# Loupe 🔍

> Open-source, local-first desktop studio for auditing web apps locally.

Loupe drives an automated browser, captures screenshots across viewports and color schemes, executes automated accessibility checks (`axe-core`), performs pixel + region visual-regression snapshot diffs, and uses BYOK vision LLMs to critique UX heuristics and propose fixes.

## ✨ Features

- **Multi-Viewport Matrix**: Captures 3 viewports (Mobile 375x812, Tablet 768x1024, Desktop 1440x900) × 2 themes (Light, Dark) deterministically.
- **axe-core Accessibility Scanner**: Comprehensive WCAG 2.2 AA validation with rule IDs, severity badges, exact DOM selectors, and fix hints.
- **Visual Regression Diffs**: Pixelmatch with odiff-style region clustering, bounding-box overlays, percentage diff metrics, and configurable pass/fail gates.
- **BYOK Vision Critique**: Support for Gemini, OpenAI, Anthropic, Ollama, and OpenAI-compatible endpoints with privacy-first OS keychain storage.
- **Offline Self-Contained Reports**: One-click export to standalone HTML (all images inline base64) and stable JSON schema.
- **Headless CI Runner**: Automated `loupe run config.yaml` CLI with non-zero exits on failed quality gates.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Click **Run Demo Audit** to instantly test Loupe against the bundled sample page!

## 📜 License

Dual-licensed under [MIT](LICENSE-MIT) OR [Apache-2.0](LICENSE-APACHE).
