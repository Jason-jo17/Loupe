---
trigger: model_decision
description: Loupe product definition and scope
---

# Loupe — product

Loupe is a free, open-source, cross-platform DESKTOP studio that audits web apps locally. You point it at a URL or local dev server; it drives an embedded/automated browser, captures screenshots across viewports and light/dark, runs automated accessibility checks (axe-core), performs visual-regression snapshot diffs, and uses a BYOK vision LLM to critique UX/heuristics and propose fixes. It exports a shareable HTML/JSON report and a CI runner. Privacy-first, no telemetry, BYOK for AI.

## Users

Front-end devs, design engineers, a11y specialists, indie SaaS founders.

## v1 scope (~2 weeks)

- Load a target (URL or local server) and crawl a supplied list of routes.
- Multi-viewport capture (mobile/tablet/desktop) x (light/dark) screenshots.
- axe-core WCAG 2.2 AA scan per route with rule, severity, selector, and fix hint.
- Visual regression: store a baseline; diff subsequent runs with pixel + region highlights.
- BYOK vision-LLM critique: send a screenshot + heuristics rubric; get prioritized UX findings.
- Report export (self-contained HTML + JSON) and a headless `loupe run config.yaml` CI runner.

## Non-goals v1

No cloud sync, no auth-walled crawling, no full-site spidering, no performance profiling.