---
trigger: always_on
description: Feature acceptance criteria
---

# Acceptance criteria

1. Target+routes load; invalid URL shows a friendly error.
2. Capture matrix: 3 viewports x 2 themes screenshots saved per route, named deterministically.
3. axe scan: each finding shows rule id, impact, selector, help URL; zero-finding pages show green.
4. Visual regression: first run sets baseline; a changed pixel region is highlighted with % diff; threshold gate configurable.
5. BYOK critique: with a key, returns ranked UX findings tied to a named heuristic; without a key, a11y + visual-diff still fully work and the AI panel shows a BYOK prompt.
6. Report export: a self-contained HTML opens offline with all images inline; JSON is schema-stable.
7. CLI/CI: `loupe run config.yaml` exits non-zero when a gate (a11y critical / diff over threshold) fails; uploads report artifact in the sample GitHub Action.
