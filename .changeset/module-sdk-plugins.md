---
"@funduslabs/module-sdk": minor
---

A module exposes one object, the result of `defineModule`, and everything it adds, its pages and navigation included, is a plugin of an extension point.

- `defineModule({ slug, version, platform, isEnabled, extensionPoints, plugins, listeners })`. `platform`, the range of platform versions, is required and set by hand until the build preset sets it.
- `defineExtensionPoint` with the kinds `component`, `value` and `meta`, a `version`, `isMultiple` and a `meta` schema of any Standard Schema library, `localizedText` and `type<T>()`.
- `definePlugin(extensionPoint, plugin)`, typed from its extension point, with optional `order` and `isEnabled`. The host checks every plugin against the definition its owner offers (kind, `isMultiple`, `meta` schema) and ignores one that does not fit.
- `usePlugin(extensionPoint)`: the enabled plugins of enabled modules, a list or one plugin, sorted by `order`, registration order and position. `component` plugins render lazily in a loading state, an error boundary and the platform context of their module; `value` plugins have `load()`.
- The extension points of the host: `platformRoutes` (`platform.routes`, mounted only below `/<slug>`), `platformNavigationItems`, `platformCommands` (the command menu) and `platformHomeWidgets`.
- New entry `@funduslabs/module-sdk/host`: `createPluginRegistry` with the checks of the host as results with a reason (module defective, plugin ignored, first plugin used), `isEnabled` run again by `setContext`, `PluginRegistryProvider`, `createModulePagesRoute`, which returns an error instead of throwing, and `PLATFORM_EXTENSION_POINTS`.

**Breaking:** the host functions moved from `@funduslabs/module-sdk` to `@funduslabs/module-sdk/host`: `createPlatform`, `createEventStream`, `createPlatformFetch`, `createModuleRoute`, `isModuleRoutes`, `isOwnOriginPath` and `PlatformProvider`, with their types. A host must still import the root entry, so that Module Federation provides the shared SDK.

Deprecated, removed when the host loads modules by their module configuration: `defineRoutes`, `ModuleRoutes`, `CreateModuleRoutes`, `DefineRoutesOptions`, `PLATFORM_SLOTS`, `PlatformSlot`, `createModuleRoute` and `isModuleRoutes`.
