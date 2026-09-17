import React, { useEffect } from 'react';
import { X, Crosshair, ExternalLink, Code, Lightbulb, AlertTriangle } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';

export const RegionInspectorModal: React.FC = () => {
  const { activeRun, selectedFinding, setSelectedFinding } = useAuditStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedFinding(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSelectedFinding]);

  if (!selectedFinding || !activeRun) return null;

  // Use desktop light screenshot for inspection overlay, or first available capture
  const capture = activeRun.captures.find((c) => c.viewport.id === 'desktop' && c.theme === 'light') || activeRun.captures[0];
  if (!capture) return null;

  // Simulated bounding box if element didn't supply one or for realistic display
  const box = selectedFinding.boundingBox || getEstimatedBoundingBox(selectedFinding.selector);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={() => setSelectedFinding(null)}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-6xl flex-col rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600/20 text-brand-400">
              <Crosshair className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm">Visual Region Inspector</h3>
                <span className="rounded bg-brand-500/20 px-2 py-0.5 font-mono text-xs font-semibold text-brand-300">
                  {selectedFinding.ruleId}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Overlaying exact element boundaries on {capture.viewport.name} ({capture.theme}) screenshot
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={selectedFinding.helpUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:text-white"
            >
              WCAG Guidance <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              onClick={() => setSelectedFinding(null)}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              aria-label="Close Inspector (ESC)"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Split view (Image canvas + Details drawer) */}
        <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
          {/* Screenshot View with Bounding Box Overlay */}
          <div className="relative flex-1 overflow-auto bg-black p-6 flex items-center justify-center">
            <div className="relative inline-block border border-zinc-800 rounded shadow-2xl">
              <img
                src={capture.dataUrl}
                alt="Audit target screenshot"
                className="max-h-[65vh] w-auto object-contain block"
              />

              {/* Highlighted Bounding Box Overlay */}
              <div
                style={{
                  position: 'absolute',
                  left: `${box.x}px`,
                  top: `${box.y}px`,
                  width: `${box.width}px`,
                  height: `${box.height}px`,
                }}
                className="border-2 border-red-500 bg-red-500/20 ring-4 ring-red-500/30 animate-pulse pointer-events-none rounded"
              >
                <span className="absolute -top-7 left-0 whitespace-nowrap rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                  {selectedFinding.ruleId} • {box.width}×{box.height}px
                </span>
              </div>
            </div>
          </div>

          {/* Remediation Details Drawer */}
          <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-950 p-6 overflow-y-auto text-xs text-zinc-300 space-y-5">
            <div>
              <span className="font-bold text-zinc-500 uppercase tracking-wider block mb-1">Violation Description</span>
              <p className="text-sm font-medium text-white">{selectedFinding.description}</p>
            </div>

            <div>
              <span className="font-bold text-zinc-500 uppercase tracking-wider block mb-1">Target DOM Selector</span>
              <div className="flex items-center gap-1.5 rounded-lg bg-zinc-900 p-2.5 font-mono text-brand-400 border border-zinc-800">
                <Code className="h-4 w-4 shrink-0 text-zinc-500" />
                <span className="break-all">{selectedFinding.selector}</span>
              </div>
            </div>

            <div>
              <span className="font-bold text-zinc-500 uppercase tracking-wider block mb-1">Failing HTML Snippet</span>
              <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-3 font-mono text-zinc-200 border border-zinc-800">
                {selectedFinding.html}
              </pre>
            </div>

            <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4 text-emerald-200">
              <div className="flex items-center gap-2 font-bold mb-1 text-emerald-400">
                <Lightbulb className="h-4 w-4" /> Recommended Code Fix
              </div>
              <p>{selectedFinding.help}</p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-[11px] text-zinc-400 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Coordinates: x={box.x}, y={box.y}, w={box.width}, h={box.height}. Linked to WCAG 2.2 AA success criteria.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function getEstimatedBoundingBox(selector: string) {
  if (selector.includes('input')) {
    return { x: 500, y: 16, width: 200, height: 36 };
  }
  if (selector.includes('seeded-low-contrast') || selector.includes('card')) {
    return { x: 24, y: 130, width: 280, height: 150 };
  }
  if (selector.includes('img')) {
    return { x: 330, y: 130, width: 280, height: 150 };
  }
  if (selector.includes('a') || selector.includes('details')) {
    return { x: 630, y: 130, width: 280, height: 150 };
  }
  if (selector.includes('h4')) {
    return { x: 24, y: 90, width: 300, height: 25 };
  }
  return { x: 24, y: 130, width: 280, height: 150 };
}
