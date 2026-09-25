# Contributing to Loupe

Thank you for your interest in contributing to **Loupe**! We are committed to fostering an inclusive, welcoming open-source community.

---

## 🎯 Guiding Principles

- **Local-first & Privacy-first**: Never send user data, target code, or audit screenshots to third parties. Telemetry and analytics are strictly prohibited.
- **Cross-Platform**: Every feature must operate seamlessly across macOS, Windows, and Linux.
- **Accessibility Dogfooding**: All UI additions to Loupe must meet **WCAG 2.2 AA** criteria (Loupe verifies its own accessibility).
- **Conventional Commits**: Commit messages must adhere to the [Conventional Commits](https://www.conventionalcommits.org/) specification (e.g. `feat:`, `fix:`, `docs:`, `chore:`, `test:`).

---

## 🛠️ Development Setup

1. **Prerequisites**:
   - Node.js 20+ and npm / pnpm
   - Rust toolchain (optional, for Tauri desktop shell builds)

2. **Clone the repository**:
   ```bash
   git clone https://github.com/Jason-jo17/Loupe.git
   cd Loupe
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Start the local dev server**:
   ```bash
   npm run dev
   ```

5. **Run tests and typecheck**:
   ```bash
   npm test
   npm run typecheck
   npm run lint
   ```

---

## 🌿 Branching & Commit Guidelines

- **Branch Naming**:
  - `feat/feature-name` for new features
  - `fix/issue-description` for bug fixes
  - `docs/doc-update` for documentation changes
- **Conventional Commits**:
  - `feat(a11y): add keyboard shortcuts cheatsheet`
  - `fix(diff): handle transparent pixel tolerance in region grouping`
  - `docs(readme): add installation guide for Linux`
  - `test(ci): add automated visual diff regression runner`

---

## 📋 Pull Request Process

1. Fork the repository and create your branch from `main`.
2. Make your changes with focused, logical commits.
3. Verify that all tests pass (`npm test`), types are valid (`npm run typecheck`), and lint checks pass (`npm run lint`).
4. Ensure your UI changes preserve keyboard accessibility, contrast ratios, and screen-reader usability.
5. Submit your Pull Request against the `main` branch with a clear description of the problem solved and testing steps performed.
6. A maintainer will review your PR and provide constructive feedback!

---

## 🏷️ Finding Tasks to Work On

Check out our [GitHub Issues](https://github.com/Jason-jo17/Loupe/issues):
- [`good first issue`](https://github.com/Jason-jo17/Loupe/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) — Great for newcomers to get familiar with the codebase!
- [`help wanted`](https://github.com/Jason-jo17/Loupe/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) — Open for community design and implementation.
- [`accessibility`](https://github.com/Jason-jo17/Loupe/issues?q=is%3Aissue+is%3Aopen+label%3Aaccessibility) — Auditing and refining WCAG 2.2 AA interactions.
