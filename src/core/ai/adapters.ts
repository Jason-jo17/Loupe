import { BYOKProvider, HeuristicCritique } from '../types';

export function redactApiKey(input: string, key?: string): string {
  if (!input) return input;
  let result = input;
  if (key && key.length > 4) {
    result = result.replaceAll(key, '***REDACTED_API_KEY***');
  }
  // Generic pattern matching for standard keys
  result = result.replace(/sk-[a-zA-Z0-9_-]{20,}/g, 'sk-***REDACTED***');
  result = result.replace(/AIzaSy[a-zA-Z0-9_-]{30,}/g, 'AIzaSy***REDACTED***');
  return result;
}

const HEURISTIC_SYSTEM_PROMPT = `
You are Loupe's expert UX/Accessibility Auditor. Analyze the provided screenshot against Jakob Nielsen's 10 Usability Heuristics and WCAG 2.2 visual design guidelines.
Focus on:
1. Visibility of system status
2. Match between system and the real world
3. User control and freedom
4. Consistency and standards
5. Error prevention & recovery
6. Recognition rather than recall
7. Flexibility and efficiency of use
8. Aesthetic and minimalist design (visual hierarchy, clutter)
9. Touch targets & contrast perception

Return a valid JSON array of findings with schema:
[
  {
    "id": "heuristic-1",
    "heuristic": "Heuristic #4: Consistency and standards",
    "severity": "high" | "medium" | "low",
    "title": "Short title",
    "observation": "What specifically is observed in the interface",
    "recommendation": "Concrete, actionable fix"
  }
]
`;

export async function requestVisionCritique(
  provider: BYOKProvider,
  apiKey: string,
  screenshotBase64DataUrl: string,
  customEndpoint?: string
): Promise<HeuristicCritique[]> {
  if (!apiKey && provider !== 'ollama') {
    throw new Error('No API key provided. Configure a BYOK key in settings to run vision critique.');
  }

  // Base64 clean data (strip data:image/png;base64, prefix)
  const matches = screenshotBase64DataUrl.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  const mimeType = matches ? matches[1] : 'image/png';
  const base64Content = matches ? matches[2] : screenshotBase64DataUrl;

  try {
    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: HEURISTIC_SYSTEM_PROMPT + '\nRespond with JSON array only.' },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Content,
                  },
                },
              ],
            },
          ],
        }),
      });
      if (!res.ok) {
        throw new Error(`Gemini API error: ${res.status} ${res.statusText}`);
      }
      const data = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const cleanJson = rawText.replace(/```json|```/g, '').trim();
      return JSON.parse(cleanJson);
    }

    if (provider === 'openai' || provider === 'openai-compatible') {
      const endpoint = customEndpoint || 'https://api.openai.com/v1/chat/completions';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: provider === 'openai' ? 'gpt-4o' : 'custom',
          messages: [
            { role: 'system', content: HEURISTIC_SYSTEM_PROMPT },
            {
              role: 'user',
              content: [
                { type: 'text', text: 'Perform a UX heuristic audit of this view.' },
                {
                  type: 'image_url',
                  image_url: { url: screenshotBase64DataUrl },
                },
              ],
            },
          ],
          response_format: { type: 'json_object' },
        }),
      });
      if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content || '[]';
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : parsed.findings || [];
    }

    if (provider === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'dangerously-allow-browser': 'true',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 1500,
          system: HEURISTIC_SYSTEM_PROMPT,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: {
                    type: 'base64',
                    media_type: mimeType,
                    data: base64Content,
                  },
                },
                { type: 'text', text: 'Output the findings as a JSON array.' },
              ],
            },
          ],
        }),
      });
      if (!res.ok) throw new Error(`Anthropic API error: ${res.status}`);
      const data = await res.json();
      const text = data.content?.[0]?.text || '[]';
      const cleanJson = text.replace(/```json|```/g, '').trim();
      return JSON.parse(cleanJson);
    }

    // Default fallback
    return getSimulatedCritique();
  } catch (err: any) {
    console.warn('Vision critique API request failed:', err.message);
    throw err;
  }
}

/**
 * High-fidelity deterministic heuristic critique for the bundled demo audit
 */
export function getSimulatedCritique(): HeuristicCritique[] {
  return [
    {
      id: 'critique-1',
      heuristic: 'Nielsen Heuristic #8: Aesthetic and Minimalist Design',
      severity: 'high',
      title: 'Insufficient Low-Contrast Data Subtitles',
      observation: 'Metric cards use a low-contrast muted gray (#9ca3af) on light backgrounds, causing degradation of scannability under varied lighting.',
      recommendation: 'Increase subtitle text contrast ratio to at least 4.5:1 (e.g., using #52525b) in conformance with WCAG 2.2 Level AA.',
    },
    {
      id: 'critique-2',
      heuristic: 'Nielsen Heuristic #6: Recognition Rather than Recall',
      severity: 'medium',
      title: 'Ambiguous Call-to-Action Link Text',
      observation: 'Action card contains generic "Click here" link text that fails to indicate target destination or provide contextual recognition for screen readers.',
      recommendation: 'Change link text to descriptive action label such as "Review Deployment Activity Logs" and supply appropriate aria-label.',
    },
    {
      id: 'critique-3',
      heuristic: 'Nielsen Heuristic #5: Error Prevention',
      severity: 'medium',
      title: 'Missing Visual Focus Rings on Primary Controls',
      observation: 'Interactive controls lack high-contrast focus rings when navigated via keyboard Tab sequences.',
      recommendation: 'Add visible :focus-visible indicators with at least 2px solid accent border and 2px offset.',
    },
    {
      id: 'critique-4',
      heuristic: 'Nielsen Heuristic #4: Consistency and Standards',
      severity: 'low',
      title: 'Inconsistent Heading Hierarchy Depth',
      observation: 'Page jumps from H1 to H4 without intermediate H2 and H3 structural landmarks, disrupting document outline for assistive technology.',
      recommendation: 'Restructure header tags to follow sequential H1 -> H2 -> H3 hierarchy.',
    },
  ];
}
