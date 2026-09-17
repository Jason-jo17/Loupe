---
trigger: always_on
description: Browser verification, packaging, CI, OSS hygiene
---

# Verification & delivery

- Browser-in-the-loop: after UI changes, the agent launches the app, runs a demo audit, screenshots the results view, and confirms axe finds the seeded issues on the sample page.
- Packaging: tauri-action matrix (macos-latest universal, ubuntu-22.04, windows-latest); macOS notarization; Windows Authenticode; Linux AppImage/.deb; auto-update via tauri-plugin-updater.
- CI: cargo test/clippy/audit, vitest, eslint, typecheck; a Playwright smoke e2e.
- License: MIT OR Apache-2.0 dual. SECURITY.md, CONTRIBUTING, conventional commits, semantic-release.
- Milestones (~2wk): D1–2 shell+capture; D3–4 axe scan+report; D5–7 visual regression; D8–9 BYOK vision critique; D10–11 CLI+Action; D12 packaging/sign/update; D13 a11y dogfood; D14 docs+polish.
- Definition of done: 7 ACs pass in CI on 3 OSes; signed auto-updating installers; Loupe passes its own AA audit; report opens offline; sample audit green in CI.
