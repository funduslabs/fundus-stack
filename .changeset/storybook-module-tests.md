---
"@fundusstack/storybook": minor
---

Add `@fundusstack/storybook/playwright` for module tests: `defineModuleTestConfig` runs `test/**/*.spec.ts` in Chromium against the built Storybook, `openStory` opens a story and waits for its loaders, render and `play` function, `expectAccessible` checks the page with axe-core including colour contrast, and `test` fails on uncaught page errors and on API requests that no MSW handler answers.
