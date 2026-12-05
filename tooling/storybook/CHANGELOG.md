# @funduslabs/storybook

## 0.1.0

### Minor Changes

- 0642bb9: New development package: every route of an app as a Storybook story with its API mocked by MSW. `mockApiLoader` answers a story's requests with `parameters.mockApi.handlers` through MSW's service worker in Storybook and MSW's server in Vitest (`setupMockApi` of `./vitest`); `mockServiceWorker()` of `./main` serves and builds the worker; `ModuleRoutesStory` and `createModuleStoryRouter` mount a remote's `./routes` below `/<slug>` as the host does; `uncoveredRoutes` lists the pages of a router without a story.
