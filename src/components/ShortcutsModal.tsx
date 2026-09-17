import React, { useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';

export const ShortcutsModal: React.FC = () => {
  const { shortcutsOpen, setShortcutsOpen } = useAuditStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setShortcutsOpen(!shortcutsOpen);
      } else if (e.key === 'Escape' && shortcutsOpen) {
        setShortcutsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcutsOpen, setShortcutsOpen]);

  if (!shortcutsOpen) return null;

  const shortcuts = [
    { key: 'Ctrl/Cmd + K', description: 'Open Command Palette' },
    { key: '?', description: 'Toggle Keyboard Shortcuts Overlay' },
    { key: 'Esc', description: 'Close modals and popovers' },
    { key: 'Tab / Shift + Tab', description: 'Navigate interactive controls with visible WCAG focus ring' },
    { key: 'Enter / Space', description: 'Activate focused button or action' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={() => setShortcutsOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-xl border border-surface-border bg-surface p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-surface-border pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-brand-600" />
            <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Keyboard Shortcuts</h3>
          </div>
          <button
            onClick={() => setShortcutsOpen(false)}
            className="rounded p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            aria-label="Close shortcuts modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {shortcuts.map((sc, i) => (
            <div key={i} className="flex items-center justify-between py-1 text-xs">
              <span className="text-zinc-600 dark:text-zinc-400">{sc.description}</span>
              <kbd className="rounded bg-surface-sunken px-2 py-1 font-mono font-bold text-zinc-800 dark:text-zinc-200 border border-surface-border">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
