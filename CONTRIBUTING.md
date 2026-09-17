# Contributing to Loupe

Thank you for your interest in contributing to Loupe!

## Principles

- **Local-first & Privacy-first**: Never send user data, code, or screenshots to third parties without explicit consent. No telemetry or analytics.
- **Cross-Platform**: Every feature must work across macOS, Windows, and Linux.
- **Accessibility**: All UI additions must strictly meet WCAG 2.2 AA (Loupe dogfoods its own a11y checks).
- **Conventional Commits**: Use conventional commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).

## Development Setup

1. Install Node.js 20+ and npm.
2. Clone this repository:
   ```bash
   git clone https://github.com/loupe-studio/loupe.git
   cd loupe
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Run tests:
   ```bash
   npm run typecheck
   npm run build
   ```
