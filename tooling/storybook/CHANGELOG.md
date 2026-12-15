# @fundusstack/storybook

## 0.2.0

### Minor Changes

- 562d74b: **Breaking:** the peer dependency on `@funduslabs/module-sdk` is now `>=0.5.0`, because `ModuleRoutesStory` imports `createModuleRoute` from `@funduslabs/module-sdk/host`. Projects on module-sdk 0.4 must upgrade it.

### Patch Changes

- Updated dependencies [562d74b]
  - @funduslabs/module-sdk@0.5.0

## 0.1.0

### Minor Changes

- 0642bb9: New development package: every route of an app as a Storybook story with its API mocked by MSW. `mockApiLoader` answers a story's requests with `parameters.mockApi.handlers` through MSW's service worker in Storybook and MSW's server in Vitest (`setupMockApi` of `./vitest`); `mockServiceWorker()` of `./main` serves and builds the worker; `ModuleRoutesStory` and `createModuleStoryRouter` mount a remote's `./routes` below `/<slug>` as the host does; `uncoveredRoutes` lists the pages of a router without a story.
