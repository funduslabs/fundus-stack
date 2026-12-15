---
"@fundusstack/storybook": minor
---

`ModuleRoutesStory` and `createModuleStoryRouter` take `module` (`slug`, optional `name` and `version`) instead of `product`, and no `translations`: the pages bring their own texts and read the language and theme with `useLanguage` and `useTheme` of the module SDK. The story renders the pages with the test platform's event bus, language and theme (`PlatformRuntimeProvider`).
