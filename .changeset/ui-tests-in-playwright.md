---
"@fundusstack/ui": patch
---

The tests of the kit are module tests in Playwright against its Storybook and package tests in `test/`, no longer jsdom tests in `src/`. `Code`, `Label`, `Text`, `Textarea`, `DataTableFilter` and `UiTranslationProvider` have stories of their own. No change to the components.
