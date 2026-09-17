# Loupe CLI & CI Quality Gate Reference

Loupe includes a headless runner sharing the same core auditing, a11y, and diff engines as the desktop studio. It enables automated pull-request verification, visual regression gating, and WCAG 2.2 AA accessibility checks in continuous integration pipelines.

## Usage

```bash
# Using the Rust binary
loupe run config.yaml [flags]

# Using the Node.js runner
node cli/loupe-ci.js run config.yaml
```

### Command Flags

| Flag | Description | Default |
| :--- | :--- | :--- |
| `run <config.yaml>` | Executes audit pipeline against specified configuration file | Required |
| `--json` | Outputs machine-readable JSON results to stdout | `false` |
| `--threshold <float>` | Overrides the visual regression mismatch percentage threshold | From config |
| `--gui` | Launches the interactive desktop studio window | `false` |

---

## Configuration File Schema (`config.yaml`)

```yaml
# Target definition
target:
  url: "http://localhost:3000"
  routes:
    - "/"
    - "/dashboard"
    - "/pricing"

# Capture matrix viewports
viewports:
  - id: mobile
    width: 375
    height: 812
  - id: tablet
    width: 768
    height: 1024
  - id: desktop
    width: 1440
    height: 900

# Color schemes
themes:
  - light
  - dark

# Quality gate thresholds
gates:
  diff_threshold_percent: 0.20   # Fail CI if visual difference exceeds 0.20%
  fail_on_critical_a11y: true     # Fail CI if any WCAG 2.2 AA critical issue is detected
```

---

## Exit Codes

| Exit Code | Meaning |
| :--- | :--- |
| `0` | **Quality Gates Passed** — All visual diffs are below the threshold and zero critical a11y violations detected. |
| `1` | **Quality Gate Failure** — Visual diff exceeded threshold or critical accessibility issues were found. |

---

## CI/CD Integration Examples

### GitHub Actions

```yaml
name: Loupe Automated Audit
on: [push, pull_request]

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      
      # Start local server or test target
      - run: npm run preview & npx wait-on http://localhost:4173
      
      # Run Loupe Quality Gate
      - name: Run Loupe Audit Gate
        run: node cli/loupe-ci.js run sample-config.yaml
        
      # Upload offline report artifact
      - name: Upload Report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: loupe-report
          path: reports/
```
