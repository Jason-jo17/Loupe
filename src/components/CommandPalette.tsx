import React, { useEffect, useState } from 'react';
import { Search, Play, Sparkles, Moon, Sun, Download, RefreshCw, Key, HelpCircle, ShieldCheck, Globe, History } from 'lucide-react';
import { useAuditStore } from '../store/auditStore';
import { useSettingsStore } from '../store/settingsStore';

export const CommandPalette: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    runAudit,
    runDemoAudit,
    runDogfoodAudit,
    setActiveTab,
    saveCurrentAsBaseline,
    setShortcutsOpen,
    setSettingsOpen,
    setHistoryOpen,
    setRouteManagerOpen,
  } = useAuditStore();

  const { theme, setTheme } = useSettingsStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const actions = [
    {
      id: 'demo-audit',
      title: 'Run Bundled Demo Audit',
      subtitle: 'Audit bundled sample page with seeded WCAG 2.2 AA issues',
      icon: Sparkles,
      action: () => {
        runDemoAudit();
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'dogfood-audit',
      title: 'Run Loupe Dogfood Self-Audit',
      subtitle: 'Audit Loupe itself using axe-core for WCAG 2.2 AA compliance',
      icon: ShieldCheck,
      action: () => {
        runDogfoodAudit();
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'run-audit',
      title: 'Run Audit on Target URL',
      subtitle: 'Captures viewports, runs axe-core, visual diff, and AI',
      icon: Play,
      action: () => {
        runAudit();
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'view-matrix',
      title: 'View Capture Matrix',
      subtitle: 'Inspect 3 viewports x 2 themes screenshots',
      icon: Search,
      action: () => {
        setActiveTab('matrix');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'view-a11y',
      title: 'View Accessibility Findings',
      subtitle: 'Inspect axe-core rules and selectors',
      icon: Search,
      action: () => {
        setActiveTab('a11y');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'view-diff',
      title: 'View Visual Regression Diffs',
      subtitle: 'Inspect pixel differences and region highlights',
      icon: RefreshCw,
      action: () => {
        setActiveTab('diff');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'update-baseline',
      title: 'Update Snapshot Baselines',
      subtitle: 'Commit current screenshots as ground truth',
      icon: RefreshCw,
      action: () => {
        saveCurrentAsBaseline();
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'export-report',
      title: 'Export HTML / JSON Report',
      subtitle: 'Download standalone offline report',
      icon: Download,
      action: () => {
        setActiveTab('report');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'toggle-theme',
      title: `Switch Theme to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      subtitle: 'Toggle Loupe design tokens',
      icon: theme === 'dark' ? Sun : Moon,
      action: () => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'open-settings',
      title: 'Configure BYOK API Keys & Settings',
      subtitle: 'Manage Gemini, OpenAI, Anthropic, Ollama keys',
      icon: Key,
      action: () => {
        setSettingsOpen(true);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'open-routes',
      title: 'Open Route Manager',
      subtitle: 'Configure and audit multiple application routes',
      icon: Globe,
      action: () => {
        setRouteManagerOpen(true);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'open-history',
      title: 'Open Audit Run History',
      subtitle: 'Browse and reload previous local audit results',
      icon: History,
      action: () => {
        setHistoryOpen(true);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'open-shortcuts',
      title: 'Keyboard Shortcuts Help',
      subtitle: 'View all documented keybindings',
      icon: HelpCircle,
      action: () => {
        setShortcutsOpen(true);
        setCommandPaletteOpen(false);
      },
    },
  ];

  const filtered = actions.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-surface-border bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-surface-border px-4">
          <Search className="h-5 w-5 text-zinc-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search actions..."
            className="w-full bg-transparent px-3 py-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          />
          <kbd className="rounded bg-surface-sunken px-2 py-0.5 text-[10px] font-mono text-zinc-500">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-xs text-zinc-500">No commands found.</div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface-sunken"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-sunken text-brand-600">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">{item.title}</div>
                    <div className="text-xs text-zinc-500">{item.subtitle}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
