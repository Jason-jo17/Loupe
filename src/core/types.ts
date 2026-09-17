export type ThemeMode = 'light' | 'dark';

export interface ViewportDefinition {
  id: string;
  name: string;
  width: number;
  height: number;
  isMobile?: boolean;
}

export const DEFAULT_VIEWPORTS: ViewportDefinition[] = [
  { id: 'mobile', name: 'Mobile', width: 375, height: 812, isMobile: true },
  { id: 'tablet', name: 'Tablet', width: 768, height: 1024, isMobile: true },
  { id: 'desktop', name: 'Desktop', width: 1440, height: 900, isMobile: false },
];

export interface CaptureItem {
  id: string;
  route: string;
  viewport: ViewportDefinition;
  theme: ThemeMode;
  dataUrl: string;
  timestamp: string;
  deterministicName: string; // e.g. "route_mobile_light_1440x900.png"
}

export type AxeImpact = 'critical' | 'serious' | 'moderate' | 'minor';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AxeFinding {
  id: string;
  ruleId: string;
  impact: AxeImpact;
  description: string;
  help: string;
  helpUrl: string;
  selector: string;
  html: string;
  boundingBox?: BoundingBox;
}

export interface VisualDiffResult {
  baselineName: string;
  currentName: string;
  diffPercentage: number;
  diffPixels: number;
  totalPixels: number;
  passed: boolean;
  threshold: number;
  diffImageDataUrl?: string;
  regionGroups: BoundingBox[];
}

export type BYOKProvider = 'gemini' | 'anthropic' | 'openai' | 'ollama' | 'openai-compatible';

export interface HeuristicCritique {
  id: string;
  heuristic: string; // e.g., "Nielsen Heuristic #4: Consistency and standards"
  severity: 'high' | 'medium' | 'low';
  title: string;
  observation: string;
  recommendation: string;
}

export interface DogfoodResult {
  timestamp: string;
  violationsCount: number;
  passed: boolean;
  violations: AxeFinding[];
}

export interface AuditRun {
  id: string;
  targetUrl: string;
  routes: string[];
  activeRoute: string;
  timestamp: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  statusMessage?: string;
  captures: CaptureItem[];
  findings: AxeFinding[];
  visualDiffs: Record<string, VisualDiffResult>; // keyed by capture id / deterministic name
  aiCritiques: HeuristicCritique[];
  dogfoodResult?: DogfoodResult;
  error?: string;
}

export interface LoupeSettings {
  theme: 'light' | 'dark' | 'system';
  byokProvider: BYOKProvider;
  apiKey: string;
  customEndpoint?: string;
  diffThresholdPercent: number; // e.g., 0.2%
}
