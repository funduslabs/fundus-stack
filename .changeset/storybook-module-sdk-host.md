---
"@funduslabs/storybook": minor
---

**Breaking:** the peer dependency on `@funduslabs/module-sdk` is now `>=0.5.0`, because `ModuleRoutesStory` imports `createModuleRoute` from `@funduslabs/module-sdk/host`. Projects on module-sdk 0.4 must upgrade it.
