# Loupe 🔍

[![License: MIT OR Apache-2.0](https://img.shields.io/badge/License-MIT%20OR%20Apache--2.0-blue.svg)](LICENSE)
[![WCAG 2.2 AA](https://img.shields.io/badge/Accessibility-WCAG%202.2%20AA-success.svg)](https://www.w3.org/WAI/standards-guidelines/wcag/)
[![Platform](https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey.svg)](#)
[![Tauri 2](https://img.shields.io/badge/Shell-Tauri%202.11-orange.svg)](https://tauri.app/)
[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TS-61dafb.svg)](https://react.dev/)
[![Privacy: Zero Telemetry](https://img.shields.io/badge/Privacy-100%25%20Local%20%2F%20No%20Telemetry-brightgreen.svg)](#)

> **Local-first, privacy-first desktop studio for automated web app auditing.**  
> Loupe orchestrates an automated browser, captures screenshots across viewport and theme matrices, executes automated accessibility checks (`axe-core`), computes pixel + region visual-regression snapshot diffs, and leverages BYOK vision LLMs to critique UX heuristics and recommend fixes.

---

## ✨ Features

- **📸 Deterministic Capture Matrix**:
  - Automatically captures across 3 standard viewports:
    - 📱 Mobile: `375 x 812`
    - 💻 Tablet: `768 x 1024`
    - 🖥️ Desktop: `1440 x 900`
  - Dual color schemes: `Light` & `Dark` themes per route with deterministic naming.
- **♿ Automated Accessibility Engine (`axe-core`)**:
  - Full automated scan against **WCAG 2.2 AA** criteria.
  - Granular findings reporting: Rule ID, impact level (`critical`, `serious`, `moderate`, `minor`), target DOM selector, failure summary, and official Deque help documentation links.
  - Zero-finding pages display clear green verified badges.
- **🔍 Pixel & Region Visual Regression**:
  - Snapshot diffing using `pixelmatch` coupled with region clustering algorithms.
  - Interactive split-wipe before/after visual diff slider.
  - Bounding-box highlight of changed visual regions with exact percentage diff metrics and configurable pass/fail thresholds.
- **🤖 BYOK Vision LLM Critique**:
  - Plug-and-play Bring-Your-Own-Key adapters for **Google Gemini**, **OpenAI**, **Anthropic Claude**, **Ollama**, and **OpenAI-compatible** endpoints.
  - Generates ranked UX heuristic critique tied to Nielsen-Norman heuristics and design principles.
  - **100% Privacy-First**: API keys are securely stored in the native OS keychain (never written to disk in plaintext and redacted from all reports and logs). Fully functional without an AI key for accessibility and visual diffing.
- **📊 Offline Standalone Reports**:
  - Export self-contained HTML reports with all screenshots, diffs, and findings embedded inline (`base64`). Opens offline in any standard browser without an internet connection. The report follows the system color scheme. Its Dark mode button remembers a reader’s choice when local storage is available.
  - Schema-stable JSON report export for programmatic parsing and dashboard ingestion.
- **⚡ Headless CLI & CI Gates**:
  - Run headless audits locally or in CI pipelines: `loupe run sample-config.yaml`.
  - Configurable failure gates: non-zero exit codes when critical accessibility issues or visual diff threshold exceedances occur.
  - Ready-to-use GitHub Action workflow with automated report artifact uploads.

---

## 🏛️ Architecture

```
                    +------------------------------------+
                    |        Loupe Desktop Studio        |
                    |      (React 19 + TypeScript)       |
                    +-----------------+------------------+
                                      |
                               Tauri 2 IPC
                                      |
                    +-----------------v------------------+
                    |           Rust Core App            |
                    |     SQLite (sqlx) Persistence      |
                    +--------+------------------+--------+
                             |                  |
               +-------------v----+        +----v-------------+
               |  axe-core & A11y |        | Playwright / CDP |
               |    WCAG 2.2 AA   |        | Capture Sidecar  |
               +------------------+        +------------------+
                             |                  |
               +-------------v----+        +----v-------------+
               |   Pixelmatch &   |        |   BYOK LLM Core  |
               |  Region Diffing  |        |  (Keychain Enc)  |
               +------------------+        +------------------+
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: v20 or later
- **npm** or **pnpm**
- **Rust**: 1.80+ (optional, required if building the native desktop shell)

### 1. Clone & Install

```bash
git clone https://github.com/Jason-jo17/Loupe.git
cd Loupe
npm install
```

### 2. Run the Desktop Studio (Dev Mode)

```bash
npm run dev
```

Open your browser to `http://localhost:5173`. Click **Run Demo Audit** to instantly test Loupe against the bundled local sample page!

### 3. Run the Headless CLI

```bash
# Run headless audit using the sample configuration
npm run cli -- sample-config.yaml

# Or execute with custom threshold overrides
node cli/loupe-ci.js sample-config.yaml
```

---

## ⚙️ Configuration (`config.yaml`)

Define your audit targets, routes, viewports, and quality gates declaratively:

```yaml
version: "1"
target:
  baseUrl: "http://localhost:5173"
  routes:
    - path: "/"
      name: "home"
    - path: "/sample-site/index.html"
      name: "sample"

viewports:
  - name: "mobile"
    width: 375
    height: 812
  - name: "tablet"
    width: 768
    height: 1024
  - name: "desktop"
    width: 1440
    height: 900

themes:
  - "light"
  - "dark"

gates:
  maxA11yCritical: 0
  maxDiffPercentage: 0.05
```

---

## 🧪 Testing & Validation

```bash
# Run the complete test suite (19 tests)
npm test

# Run TypeScript typechecks
npm run typecheck

# Run linter
npm run lint

# Build production bundle
npm run build
```

---

## 🤝 Contributing

We welcome contributions from the community! Check out our [Contributing Guide](CONTRIBUTING.md) to get started.

- Looking for a good starter task? Check issues tagged [`good first issue`](https://github.com/Jason-jo17/Loupe/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
- Please adhere to our [Code of Conduct](CODE_OF_CONDUCT.md).
- Follow [Conventional Commits](https://www.conventionalcommits.org/) for all pull requests.
- All UI contributions must dogfood Loupe and satisfy **WCAG 2.2 AA**.

---

## 🔒 Security & Privacy

Loupe operates under a **local-first, zero-telemetry** commitment:
- No tracking pixels, analytics, or background telemetry.
- All audited screenshots, baselines, and reports reside on your local machine.
- LLM API keys are encrypted in your OS keychain and never written to disk in plaintext.

Review our full [Security Policy](SECURITY.md) for vulnerability disclosure details.

---

## 📜 License

Dual-licensed under either:

- **MIT License** ([LICENSE-MIT](LICENSE-MIT) or http://opensource.org/licenses/MIT)
- **Apache License, Version 2.0** ([LICENSE-APACHE](LICENSE-APACHE) or http://www.apache.org/licenses/LICENSE-2.0)

at your option.
