---
"@fundusstack/module-sdk": minor
---

`pnpm dev` of a module starts the development host.

- `defineModuleConfig` starts it with the development server, on port 3000 or `devHost.port`; `devHost.proxy` forwards requests of `platform.fetch`, and `devHost: false` starts none. It loads the module through Module Federation from its development server, checks it as the host does, and shows its pages, navigation and plugins, with the permissions, language and theme of the test user to choose.
- `/testing` exports `DevHost` and `mountDevHost`, the page of the development host; `react-dom` is an optional peer dependency for it.
- The development server builds without React Refresh: a module has no HMR, and the calls of React Refresh failed in every host page.
- `ITestPlatform.register` takes the export of a module unchecked, like the host's registry.
