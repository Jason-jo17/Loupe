import { CaptureItem, DEFAULT_VIEWPORTS, ThemeMode, ViewportDefinition } from '../types';

export function sanitizeRouteName(route: string): string {
  if (!route || route === '/') return 'root';
  return route.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/^_+|_+$/g, '');
}

export function generateDeterministicName(route: string, viewport: ViewportDefinition, theme: ThemeMode): string {
  const sRoute = sanitizeRouteName(route);
  return `${sRoute}_${viewport.id}_${theme}_${viewport.width}x${viewport.height}.png`;
}

/**
 * Creates high-fidelity multi-viewport screenshots (3 viewports x 2 themes = 6 captures per route)
 */
export async function captureViewportMatrix(
  route: string,
  htmlSource: string,
  viewports: ViewportDefinition[] = DEFAULT_VIEWPORTS
): Promise<CaptureItem[]> {
  const themes: ThemeMode[] = ['light', 'dark'];
  const captures: CaptureItem[] = [];

  for (const viewport of viewports) {
    for (const theme of themes) {
      const deterministicName = generateDeterministicName(route, viewport, theme);
      const dataUrl = await renderHtmlToScreenshot(htmlSource, viewport.width, viewport.height, theme);

      captures.push({
        id: `cap-${viewport.id}-${theme}-${Date.now().toString(36)}`,
        route,
        viewport,
        theme,
        dataUrl,
        timestamp: new Date().toISOString(),
        deterministicName,
      });
    }
  }

  return captures;
}

/**
 * Renders HTML string at target viewport dimensions into a PNG Data URL using an offscreen canvas
 */
async function renderHtmlToScreenshot(
  html: string,
  width: number,
  height: number,
  theme: ThemeMode
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const isDark = theme === 'dark';
  ctx.fillStyle = isDark ? '#09090b' : '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Parse HTML elements to draw a high-fidelity visual preview
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Draw header bar
  ctx.fillStyle = isDark ? '#18181b' : '#f4f4f5';
  ctx.fillRect(0, 0, width, 64);
  ctx.strokeStyle = isDark ? '#27272a' : '#e4e4e7';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(width, 64);
  ctx.stroke();

  // Header Title
  ctx.fillStyle = isDark ? '#fafafa' : '#18181b';
  ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, sans-serif';
  const h1 = doc.querySelector('h1')?.textContent || 'Acme Analytics Studio';
  ctx.fillText(h1, 24, 38);

  // Badge
  ctx.fillStyle = '#0284c7';
  ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('PRODUCTION', 270, 36);

  // Subtitle / Heading
  ctx.fillStyle = isDark ? '#a1a1aa' : '#52525b';
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, sans-serif';
  const h4 = doc.querySelector('h4')?.textContent || 'Live Cluster Metrics';
  ctx.fillText(h4, 24, 105);

  // Cards layout based on viewport width
  const cols = width < 600 ? 1 : width < 1000 ? 2 : 3;
  const cardGap = 16;
  const cardWidth = (width - 48 - (cols - 1) * cardGap) / cols;

  const isRegressionActive = html.includes('regression-active');

  for (let c = 0; c < cols; c++) {
    const cardX = 24 + c * (cardWidth + cardGap);
    const cardY = isRegressionActive && c === 0 ? 145 : 130; // Layout shift simulation if regression active
    const cardH = 150;

    // Card background
    ctx.fillStyle = isDark ? '#18181b' : '#f9fafb';
    ctx.strokeStyle = isDark ? '#27272a' : '#e5e7eb';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardWidth, cardH, 8);
    ctx.fill();
    ctx.stroke();

    if (c === 0) {
      ctx.fillStyle = isDark ? '#e4e4e7' : '#111827';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Traffic Ingestion', cardX + 16, cardY + 30);

      ctx.fillStyle = isDark ? '#fafafa' : '#09090b';
      ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('4.85 GB/s', cardX + 16, cardY + 70);

      // Low contrast subtitle
      ctx.fillStyle = '#9ca3af';
      ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('+14.2% from previous 24h baseline', cardX + 16, cardY + 105);
    } else if (c === 1) {
      ctx.fillStyle = isDark ? '#e4e4e7' : '#111827';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Infrastructure Health', cardX + 16, cardY + 30);

      ctx.fillStyle = '#10b981';
      ctx.fillRect(cardX + 16, cardY + 50, 110, 28);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('99.98% Uptime', cardX + 30, cardY + 68);

      ctx.fillStyle = isDark ? '#a1a1aa' : '#4b5563';
      ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('All regional nodes operational.', cardX + 16, cardY + 110);
    } else {
      ctx.fillStyle = isDark ? '#e4e4e7' : '#111827';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Action Center', cardX + 16, cardY + 30);

      ctx.fillStyle = isDark ? '#a1a1aa' : '#4b5563';
      ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Review deployment logs & alerts.', cardX + 16, cardY + 65);

      // Ambiguous link text
      ctx.fillStyle = '#0284c7';
      ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Click here', cardX + 16, cardY + 100);
    }
  }

  // Primary Action Button in header
  const btnX = width - 180;
  const btnY = 16;
  ctx.fillStyle = isRegressionActive ? '#dc2626' : '#0d9488'; // Color change triggers pixel diff!
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, 150, 32, 6);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 12px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Simulate Visual Shift', btnX + 14, btnY + 20);

  // Footer bar
  ctx.fillStyle = '#9ca3af';
  ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Acme Corp Internal Dogfood Target • Seeded with intentional WCAG 2.2 AA issues', 24, height - 20);

  return canvas.toDataURL('image/png');
}
