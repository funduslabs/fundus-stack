---
"@fundusstack/module-sdk": minor
---

Breaking: the deprecated `./routes` API is removed, since every module exposes only `./module` and the host loads
nothing else.

- `defineRoutes`, `ModuleRoutes`, `CreateModuleRoutes`, `PLATFORM_SLOTS` and `PlatformSlot` are gone. Pages are the
  value of a `platformRoutes` plugin (`ICreateModuleRoutes`); home widgets are plugins of `platformHomeWidgets`.
- `createModuleRoute`, `CreateModuleRouteInput` and `isModuleRoutes` are gone from `/host`. The host mounts a module's
  pages with `createModulePagesRoute`.
