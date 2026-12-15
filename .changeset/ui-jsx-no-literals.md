---
"@fundusstack/ui": patch
---

No `.tsx` file of the kit outside its stories holds a literal text any more:
the example console in Storybook takes its texts from i18next resources, and
oxlint's `react/jsx-no-literals` keeps it so. The published components do not
change.
