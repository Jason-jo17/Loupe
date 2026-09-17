---
trigger: always_on
description: Pinned tech stack (verify versions at build)
---

# Stack (VERIFY with npm view / cargo search)

- Shell: Tauri 2.11.x (Rust 2024). Frontend React 19 + TS 5 + Vite 6; Zustand; Tailwind + tokens.
- Browser automation: bundle a Playwright (Chromium) sidecar OR use a WebView2/webkit capture path; prefer Playwright sidecar for deterministic cross-browser screenshots. Justify in an ADR.
- a11y: axe-core (npm) run in the page context.
- Image diff: pixelmatch + odiff-style region grouping; store baselines on disk.
- LLM: BYOK adapters (Anthropic, OpenAI, Gemini, Ollama, OpenAI-compatible) with vision. Keys in OS keychain; never on disk in plaintext; redact in logs/reports.
- Persistence: SQLite via sqlx (runs, findings, baselines metadata); images on disk.
- CLI: `loupe` Rust binary sharing core; clap; JSON output; non-zero exit on failed gates.
