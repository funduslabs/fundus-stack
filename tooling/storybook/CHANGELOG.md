# @fundusstack/storybook

## 0.6.2

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4

## 0.6.1

### Patch Changes

- 0664422: The mock API helpers read MSW frames, story parameters and mock calls without type assertions (07 Code style § 7.7 (5)). `mockApiLoader` now types `parameters.mockApi` as `IMockApiParameter`; Storybook's loader context still fits. Behaviour does not change.
- Updated dependencies [6a740dd]
  - @fundusstack/core@0.10.3

## 0.6.0

### Minor Changes

- 9ae7445: Breaking: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface is named `I<Name>` (`IMockApi`, `IMockApiHandlers`, `IStorybookPreview`, …); `ExpectAccessibleOptions` is `IExpectAccessibleArgs` and `ModuleTestConfigOptions` is `IDefineModuleTestConfigArgs`.

## 0.5.4

### Patch Changes

- c2693f4: The README keeps an app's MSW handlers in its `test/fixtures/`, outside `src/`, and names the story ids of a route's own story file.

## 0.5.3

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.5.2

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.5.1

### Patch Changes

- f05ee1d: The source files lie in the folders of 07 Code style § 7.2 (`config/`, `constants/`, `interfaces/`, `services/`). The public API is unchanged.

## 0.5.0

### Minor Changes

- d79e162: Breaking: `ModuleRoutesStory`, `createModuleStoryRouter` and `ModuleStoryRouterOptions` are removed, together with the
  `./routes` API of `@fundusstack/module-sdk`. A module renders its pages and plugins with `ModuleRouteStory` and
  `PluginStory` of `@fundusstack/module-sdk/testing`. The package no longer depends on `@fundusstack/module-sdk`,
  `@tanstack/react-query` or `react`.

## 0.4.0

### Minor Changes

- 5abab25: `@fundusstack/storybook/playwright` adds `updateStoryArgs`, which rerenders the open story with new args, and `storyArgCalls`, which reads the calls of an arg of `fn()` from `storybook/test`. `expectAccessible(page, { scope: "component" })` checks the story of a component without the rules only a whole page meets.

## 0.3.1

### Patch Changes

- 3b343bb: The README points modules with a module configuration to `ModuleRouteStory`, `PluginStory` and `uncoveredRoutes` of `@fundusstack/module-sdk/testing`.
- Updated dependencies [3b343bb]
  - @fundusstack/module-sdk@0.8.0

## 0.3.0

### Minor Changes

- bef1074: **Breaking:** the packages move from `@funduslabs` on GitHub Packages to
  `@fundusstack` on npm (`https://registry.npmjs.org/`). The code is the same;
  only the scope and the registry change. Releases of the old names stop, and
  the old names are deprecated.

  Migrate a consumer once:

  1. Replace the scope in every `package.json`, import, filter and script, for
     example with
     `git grep -lz '@funduslabs' | xargs -0 perl -pi -e 's/\@funduslabs\b/\@fundusstack/g'`.
  2. Point the scope at npm instead of GitHub Packages. The packages are
     restricted, so reading them needs a token of the npm organisation
     `fundusstack`. In `.npmrc`:

     ```ini
     @fundusstack:registry=https://registry.npmjs.org/
     //registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
     ```

     In CI, set `NODE_AUTH_TOKEN` to a read-only npm token for `@fundusstack`
     (`actions/setup-node` with `registry-url: https://registry.npmjs.org`).
     Locally, run `npm login` as a member of the organisation.

  3. Run `pnpm install` to rewrite the lockfile.

- 813e6f5: `ModuleRoutesStory` and `createModuleStoryRouter` take `module` (`slug`, optional `name` and `version`) instead of `product`, and no `translations`: the pages bring their own texts and read the language and theme with `useLanguage` and `useTheme` of the module SDK. The story renders the pages with the test platform's event bus, language and theme (`PlatformRuntimeProvider`).
- d69cc9f: Add `@fundusstack/storybook/playwright` for module tests: `defineModuleTestConfig` runs `test/**/*.spec.ts` in Chromium against the built Storybook, `openStory` opens a story and waits for its loaders, render and `play` function, `expectAccessible` checks the page with axe-core including colour contrast, and `test` fails on uncaught page errors and on API requests that no MSW handler answers.

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 1e11b70: `createModuleStoryRouter` returns the test platform typed as `ITestPlatform` of the module SDK.
- Updated dependencies [1dcf6ff]
- Updated dependencies [23c8bda]
- Updated dependencies [20284e6]
- Updated dependencies [813e6f5]
- Updated dependencies [1e11b70]
- Updated dependencies [bef1074]
  - @fundusstack/module-sdk@0.7.0

## 0.2.0

### Minor Changes

- 562d74b: **Breaking:** the peer dependency on `@funduslabs/module-sdk` is now `>=0.5.0`, because `ModuleRoutesStory` imports `createModuleRoute` from `@funduslabs/module-sdk/host`. Projects on module-sdk 0.4 must upgrade it.

### Patch Changes

- Updated dependencies [562d74b]
  - @funduslabs/module-sdk@0.5.0

## 0.1.0

### Minor Changes

- 0642bb9: New development package: every route of an app as a Storybook story with its API mocked by MSW. `mockApiLoader` answers a story's requests with `parameters.mockApi.handlers` through MSW's service worker in Storybook and MSW's server in Vitest (`setupMockApi` of `./vitest`); `mockServiceWorker()` of `./main` serves and builds the worker; `ModuleRoutesStory` and `createModuleStoryRouter` mount a remote's `./routes` below `/<slug>` as the host does; `uncoveredRoutes` lists the pages of a router without a story.
