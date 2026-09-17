import { describe, it, expect } from 'vitest';
import { redactApiKey, getSimulatedCritique } from '../src/core/ai/adapters';

describe('AI Adapters & Privacy Guardrails', () => {
  it('redacts sensitive API keys in text logs and URLs', () => {
    const secretKey = 'sk-ant-api03-abcdef1234567890abcdef1234567890';
    const log = `Calling Anthropic endpoint with Authorization: Bearer ${secretKey}`;
    const redacted = redactApiKey(log, secretKey);

    expect(redacted).not.toContain(secretKey);
    expect(redacted).toContain('***REDACTED');
  });

  it('redacts Gemini and OpenAI keys via regex pattern detection', () => {
    const geminiKey = 'AIzaSyAbcdef1234567890abcdef1234567890';
    const textWithGemini = `Request URL: https://generativelanguage.googleapis.com/?key=${geminiKey}`;
    expect(redactApiKey(textWithGemini)).toContain('AIzaSy***REDACTED***');
    expect(redactApiKey(textWithGemini)).not.toContain(geminiKey);

    const openaiKey = 'sk-abcdef1234567890abcdef1234567890abcdef';
    const textWithOpenAI = `Header Authorization: Bearer ${openaiKey}`;
    expect(redactApiKey(textWithOpenAI)).toContain('sk-***REDACTED***');
    expect(redactApiKey(textWithOpenAI)).not.toContain(openaiKey);
  });

  it('generates simulated critiques aligned with heuristics rubric', () => {
    const findings = getSimulatedCritique();
    expect(findings.length).toBeGreaterThan(0);
    for (const finding of findings) {
      expect(finding.id).toBeDefined();
      expect(['high', 'medium', 'low']).toContain(finding.severity);
      expect(finding.heuristic).toBeDefined();
      expect(finding.observation).toBeTruthy();
      expect(finding.recommendation).toBeTruthy();
    }
  });
});
