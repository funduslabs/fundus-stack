---
"@fundusstack/storybook": minor
---

Breaking: `ModuleRoutesStory`, `createModuleStoryRouter` and `ModuleStoryRouterOptions` are removed, together with the
`./routes` API of `@fundusstack/module-sdk`. A module renders its pages and plugins with `ModuleRouteStory` and
`PluginStory` of `@fundusstack/module-sdk/testing`. The package no longer depends on `@fundusstack/module-sdk`,
`@tanstack/react-query` or `react`.
