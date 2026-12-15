---
"@fundusstack/module-sdk": minor
---

`/testing` is a fake platform for the new API, with story helpers (breaking).

- `createTestPlatform` keeps a registry of plugins with the checks of the host: `register(module)` checks a module configuration and registers its plugins and listeners; a configuration from its source, without `platform`, gets the range the build preset would set. `platformVersion` (the module SDK's by default) and `extensionPoints` (offered as if their owner were registered) are new arguments; `registry` and `platformOf(slug)` are new members.
- The permissions can change: `setPermissions` runs `isEnabled` of every module and plugin again, every platform object answers with the new permissions, and `TestPlatformProvider` renders its children anew. `permissions` and `subscribe` read them.
- The test observes the bus: `published` lists every delivered browser event with its publisher; `publish` takes an optional publisher.
- `TestPlatformProvider` also gives `usePlugin` the plugins of the registered modules.
- `ModuleRouteStory` renders a page of a module configuration below `/<slug>`, `createModulePagesRouter` returns its router for tests, and `PluginStory` renders one plugin of a module configuration for a `component` extension point.
- The types are renamed: `ICreateTestPlatformArgs` (was `CreateTestPlatformOptions`), `ITestPlatform` (was `TestPlatform`), `ITestEvent` (was `TestEvent`) and `ITestPlatformProviderProps` (was `TestPlatformProviderProps`).
