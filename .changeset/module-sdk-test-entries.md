---
"@fundusstack/module-sdk": minor
---

A module needs only the module SDK for its stories, its Vitest setup and its Playwright module tests. The helpers of
`@fundusstack/storybook` moved here: `mockApiLoader` and `handlersOf` to `/testing`, the Vite plugin
`mockServiceWorker()` to the new entry `/storybook`, `setupMockApi()` to `/vitest`, and `defineModuleTestConfig`,
`test`, `expect`, `openStory`, `expectAccessible`, `updateStoryArgs` and `storyArgCalls` to `/playwright`. The
interfaces have the `I` prefix now: `IMockApi`, `IMockApiHandlers`, `IMockApiParameter`, `IDefineModuleTestConfigArgs`,
`IExpectAccessibleOptions`. `msw`, `vite`, `vitest`, `playwright` and `axe-core` are optional peer dependencies: a module
that installs none of them still builds, its development host included.
