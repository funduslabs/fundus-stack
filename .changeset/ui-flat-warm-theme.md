---
"@fundusstack/ui": minor
---

Give `@fundusstack/ui` a flat, warm visual language (ADR 0009): cream and near-black
neutrals, hairline borders instead of shadows, near-square corners, ink-black
primary buttons (new `--fui-primary*` tokens), an orange accent for controls,
a chalkboard green for data display (new `--fui-data*` tokens and a `data`
tone on `Badge`, `Progress`, `StatusIndicator`, `Timeline` and `Text`;
`Progress` defaults to it) and a mint-to-green `spectrum` (tokens and utility). Headings use Geist
(`--font-display`), labels Space Mono (`--font-label`), code DM Mono. The
`panel-sheen` and `key-sheen` utilities are removed and `engraved-t` /
`engraved-b` are now `rule-t` / `rule-b`.
