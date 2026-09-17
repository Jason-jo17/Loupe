# ADR 0001: Architecture Decision Record — Playwright (Chromium) Sidecar vs WebView2 / WebKit

## Status
Accepted

## Context
Loupe requires automated browser capture across viewports (Mobile, Tablet, Desktop) and themes (Light, Dark), in-page script injection for `axe-core` accessibility scanning, and pixel-accurate screenshot generation for visual regression diffing.

We evaluated two architectural paths:
1. **Host-Native WebViews (WebView2 on Windows, WebKit on macOS, WebKitGTK on Linux)**:
   - Uses the platform's native web engine embedded inside Tauri windows.
   - *Pros*: Smaller initial installer bundle size.
   - *Cons*: Non-deterministic cross-platform rendering (different subpixel antialiasing, font fallbacks, CSS feature support variations across macOS and Windows leading to false-positive visual regression diffs), lack of isolated background multi-viewport parallelization, and inability to run seamlessly in headless CI runners without a full virtual display server.
2. **Bundled Playwright (Chromium) Automation Sidecar**:
   - Bundles or drives a managed Chromium instance via Playwright automation protocol.
   - *Pros*:
     - **Deterministic Cross-Platform Rendering**: Identical layout, font metrics, CSS rendering, and color profile across macOS, Windows, and Linux.
     - **True Multi-Viewport Emulation**: Device scale factors, touch events, and viewport boundaries match mobile and tablet specifications precisely.
     - **Headless CI Compatibility**: Runs in containerized GitHub Actions / CLI runners without requiring a physical desktop session.
     - **Rich In-Page Evaluation**: Clean, isolated execution of axe-core without interfering with host application DOM.
   - *Cons*: Requires sidecar binary / browser package management.

## Decision
We choose the **Playwright (Chromium) sidecar** architecture as the primary automated capture engine. For development and client-side demo runs, Loupe additionally provides a lightweight in-browser canvas and iframe/sample runner so demo audits and web development operate immediately without external prerequisites.

## Consequences
- Visual regression snapshots are deterministic across developers' machines and CI.
- `axe-core` scans run consistently in an authentic Chromium browser environment.
- Headless CI execution (`loupe run config.yaml`) uses the same capture engine as the desktop studio.
