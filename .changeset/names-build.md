---
"@fundusstack/build": minor
---

Breaking: names and types follow 07 Code style § 7.6 and § 7.7. `HostPresetOptions` is `IDefineHostConfigArgs`, and `DevRemote`, `ServerSetup` and `SharedEntry` are `IDevRemote`, `IServerSetup` and `ISharedEntry`. `SharedSingletonPackage` is now `ISharedSingletonPackage`, re-exported from `@fundusstack/module-sdk/build` instead of a local alias.
