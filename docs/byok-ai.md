# Bring-Your-Own-Key (BYOK) Vision AI & Heuristics Rubric

Loupe features privacy-first, local-first UX heuristics and design critique capabilities powered by vision-capable Large Language Models.

## Privacy & Key Security Guarantees

- **Local-Only Storage**: API keys are saved exclusively in local client storage or the OS Keychain. They are never transmitted to any Loupe or third-party telemetry servers.
- **In-Flight Redaction**: Sensitive API tokens (matching `sk-...`, `AIzaSy...`, or bearer credentials) are automatically redacted with `***REDACTED***` in all debug logs, system traces, and exported HTML/JSON reports.
- **Optional Usage**: Loupe remains 100% operational without an API key. Matrix captures, axe-core scans, pixel diffs, and report exports require zero credentials.

---

## Supported Vision Providers

| Provider | Model Identifier | Custom Endpoint Support | Notes |
| :--- | :--- | :--- | :--- |
| **Google Gemini** | `gemini-2.0-flash` | Yes | High-speed multimodal analysis |
| **Anthropic Claude** | `claude-3-5-sonnet-20241022` | Yes | Nuanced design & layout critiques |
| **OpenAI** | `gpt-4o` | Yes | Comprehensive vision inspection |
| **Ollama** | `llama3.2-vision` / `llava` | Yes (e.g. `http://localhost:11434`) | 100% local offline vision execution |
| **OpenAI-Compatible**| Configurable | Yes | vLLM, LiteLLM, LMStudio, LocalAI |

---

## Jakob Nielsen's 10 Usability Heuristics Rubric

Loupe evaluates interfaces against established usability engineering principles:

1. **Visibility of system status**: Does the UI communicate progress, active states, and system feedback within reasonable time?
2. **Match between system and the real world**: Does the language, iconography, and information architecture follow familiar user mental models?
3. **User control and freedom**: Are destructive actions reversible with clear cancel/undo paths?
4. **Consistency and standards**: Are design tokens (spacing, typography, interaction states) consistently applied across routes?
5. **Error prevention**: Does the UI prevent errors before they occur with constraints and input verification?
6. **Recognition rather than recall**: Are actions, options, and previous states visible without forcing cognitive recall?
7. **Flexibility and efficiency of use**: Does the interface support both novice interactions and expert accelerators (keyboard shortcuts, command palettes)?
8. **Aesthetic and minimalist design**: Does the layout prioritize visual hierarchy and eliminate unnecessary visual noise?
9. **Help users recognize, diagnose, and recover from errors**: Are error messages plain-language, precise, and actionable?
10. **Help and documentation**: Are contextual help, tooltips, and shortcut guides readily accessible?
