# @fundusstack/storybook

Storybook for the Fundus apps, the host `app-platform` and every product
remote `module-<slug>`: every route of an app is a story, its API mocked
with [MSW](https://mswjs.io). The same handlers answer in Storybook (MSW's
service worker), in Vitest (MSW's server) and in Playwright module tests
against a built Storybook (`iframe.html?id=<story-id>`), so a page can be
changed and tested without the platform, the product's service or a sign-in.
A development package: it belongs in `devDependencies`, next to `msw`.

A module with a module configuration (`./module`) mounts its pages and
plugins with `ModuleRouteStory`, `PluginStory` and `uncoveredRoutes` of
`@fundusstack/module-sdk/testing`; `ModuleRoutesStory` here mounts the
deprecated `./routes`. The MSW loader, the Vite plugin, the Vitest setup and
the module tests stay here.

| Export                                                   | Purpose                                                                               |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `mockApiLoader`                                          | Storybook loader: answers the story's requests with `parameters.mockApi.handlers`     |
| `ModuleRoutesStory`                                      | Renders a remote's `./routes` below `/<slug>` as the host mounts them, at a `path`    |
| `createModuleStoryRouter(options)`                       | The router, query client and test platform `ModuleRoutesStory` renders, for tests     |
| `uncoveredRoutes(router, paths)`                         | The pages of a router that none of the paths opens: `[]` once every route has a story |
| `handlersOf`, `MockApiParameter`, …                      | The handlers of a story as one list; the parameter's types                            |
| `mockServiceWorker()` (`./main`)                         | Vite plugin: serves MSW's worker in `storybook dev`, writes it in `storybook build`   |
| `setupMockApi()` (`./vitest`)                            | Vitest setup: MSW's server for `mockApiLoader`; an unanswered `/api/` request fails   |
| `defineModuleTestConfig` (`./playwright`)                | Playwright config: `test/**/*.spec.ts` in Chromium against the built Storybook        |
| `test`, `openStory`, `expectAccessible` (`./playwright`) | A module test: open a story, check it with axe; errors and unmocked requests fail     |
| `updateStoryArgs`, `storyArgCalls` (`./playwright`)      | Rerender the open story with new args; read the calls of an arg of `fn()`             |

## Set-up

```ts
// .storybook/main.ts
import { mockServiceWorker } from "@fundusstack/storybook/main";
import { mergeConfig } from "vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  framework: "@storybook/react-vite",
  viteFinal: (config) => mergeConfig(config, { plugins: [mockServiceWorker()] }),
};
```

```tsx
// .storybook/preview.tsx
import { mockApiLoader } from "@fundusstack/storybook";

const preview: Preview = { loaders: [mockApiLoader] };
```

```ts
// vitest.setup.ts
import { setupMockApi } from "@fundusstack/storybook/vitest";
import { setProjectAnnotations } from "@storybook/react-vite";
import preview from "./.storybook/preview.tsx";

setProjectAnnotations(preview);
export const mockApi = setupMockApi();
```

In Vitest, run a story's loaders before rendering it: `await Story.load()`
(`composeStories`), then `render(<Story />)`.

## Handlers

A story names its handlers in `parameters.mockApi.handlers`: a list, or
named lists, so a story replaces one list of its meta and keeps the others.
Every story starts with only its own handlers. In Storybook, a request
below `/api/` that no handler answers is a warning; in Vitest, it fails.

```tsx
const meta = {
  parameters: { mockApi: { handlers: { gateway: gatewayHandlers(), platform: directoryHandlers() } } },
};

export const Unavailable: Story = {
  parameters: {
    mockApi: {
      handlers: { gateway: [http.all("*/api/mcp-gateway/*", () => new HttpResponse(null, { status: 503 }))] },
    },
  },
};
```

Keep an app's handlers in its `src/testing/` and build them from fixtures
with the service's rules, so stories, tests and end-to-end runs share one
fake. A handler module may hold state (a created server shows in the
list); create it per story where a story changes data.

## A story per route

A remote renders its routes with `ModuleRoutesStory`; the host renders its
own router with its pages and layout. Either way, one story per route, and
a test that keeps it so:

```tsx
// src/routes.stories.tsx of a remote
export const Servers: Story = {
  render: () => <ModuleRoutesStory routes={routes} module={{ slug: "mcp-gateway" }} language="de" path="/servers" permissions={[…]} />,
};

// a test
const { router } = createModuleStoryRouter({ routes, module: { slug: "mcp-gateway" } });
expect(uncoveredRoutes(router, storyPaths)).toEqual([]);
```

`ModuleRoutesStory` answers `platform.fetch` with the browser's `fetch`
(MSW), unless `fetch` is given; `permissions`, `language`, `theme`,
`principal` and `tenant` set the test platform. The pages get the test
platform's event bus, language and theme (`useEvent`, `useLanguage`,
`useTheme`); the module brings its own translations.

## Module tests

A module test is a Playwright test in `test/` of an app or of a package
that exports React components, run against its built Storybook with every
request answered by the story's MSW handlers. `storybook build` writes
MSW's worker next to `iframe.html`, and the worker is registered relative
to the page, so a static Storybook works from any path.

```ts
// playwright.config.ts: one port per app or package, so they run side by side
import { defineModuleTestConfig } from "@fundusstack/storybook/playwright";

export default defineModuleTestConfig({ port: 6108 });
```

```ts
// test/signIn.spec.ts
import { expect, expectAccessible, openStory, test } from "@fundusstack/storybook/playwright";

test("the sign-in page sends a code", async ({ page }) => {
  await openStory(page, "routes--sign-in");
  await page.getByLabel("Email").fill("ada@kestrel.example");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Check your email" })).toBeVisible();
  await expectAccessible(page);
});
```

- **Set-up.** Install `playwright`, `axe-core` and `vite` next to this
  package. The config serves `storybook-static/` with `vite preview` and
  runs `test/**/*.spec.ts` (`MODULE_TESTS`); exclude them from Vitest with
  `exclude: [...configDefaults.exclude, "test/**/*.spec.ts"]`. Add the
  scripts `build-storybook` (`storybook build`) and `test:modules`
  (`playwright test`): the root's `pnpm test:modules` builds Storybook
  first and runs in `pnpm check` and CI, not in `check:push`.
- **`openStory(page, id)`** opens `iframe.html?id=<id>&viewMode=story` and
  waits until the story's loaders, render and `play` function have
  finished; a missing or failing story fails the test.
- **`expectAccessible(page, { scope })`** runs axe-core on the page for WCAG
  2.2 AA and best practices, colour contrast included (only `region` is off,
  as a story shows part of a page). Run it after the page's data has loaded.
  `scope: "component"` also leaves out the rules only a whole page meets (a
  main landmark, a level-1 heading), for the story of a component.
- **`updateStoryArgs(page, args)`** gives the open story new args, as
  Storybook's controls do, and waits until it has rendered with them: the
  way to let a host change the props of a component on screen.
- **`storyArgCalls(page, name)`** returns the calls of an arg of `fn()` from
  `storybook/test`, e.g. `[["ada@example.com"]]` after the user submitted an
  address. Storybook clears them on every render, so read them before
  `updateStoryArgs`.
- **`test`** fails a test whose page throws an uncaught error or sends a
  request below `/api/` that no handler of the story answers.

## Tests of this package

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/storybook`, as its consumers do, and MSW answers their requests.
