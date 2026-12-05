# @funduslabs/storybook

Storybook for the Fundus apps, the host `module-platform` and every product
remote `module-<slug>`: every route of an app is a story, its API mocked
with [MSW](https://mswjs.io). The same handlers answer in Storybook (MSW's
service worker), in Vitest (MSW's server) and in end-to-end tests against a
built Storybook (`iframe.html?id=<story-id>`), so a page can be changed
without the platform, the product's service or a sign-in.
A development package: it belongs in `devDependencies`, next to `msw`.

| Export                              | Purpose                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------- |
| `mockApiLoader`                     | Storybook loader: answers the story's requests with `parameters.mockApi.handlers`     |
| `ModuleRoutesStory`                 | Renders a remote's `./routes` below `/<slug>` as the host mounts them, at a `path`    |
| `createModuleStoryRouter(options)`  | The router, query client and test platform `ModuleRoutesStory` renders, for tests     |
| `uncoveredRoutes(router, paths)`    | The pages of a router that none of the paths opens: `[]` once every route has a story |
| `handlersOf`, `MockApiParameter`, … | The handlers of a story as one list; the parameter's types                            |
| `mockServiceWorker()` (`./main`)    | Vite plugin: serves MSW's worker in `storybook dev`, writes it in `storybook build`   |
| `setupMockApi()` (`./vitest`)       | Vitest setup: MSW's server for `mockApiLoader`; an unanswered `/api/` request fails   |

## Set-up

```ts
// .storybook/main.ts
import { mockServiceWorker } from "@funduslabs/storybook/main";
import { mergeConfig } from "vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  framework: "@storybook/react-vite",
  viteFinal: (config) => mergeConfig(config, { plugins: [mockServiceWorker()] }),
};
```

```tsx
// .storybook/preview.tsx
import { mockApiLoader } from "@funduslabs/storybook";

const preview: Preview = { loaders: [mockApiLoader] };
```

```ts
// vitest.setup.ts
import { setupMockApi } from "@funduslabs/storybook/vitest";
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
  render: () => <ModuleRoutesStory routes={routes} product={{ slug: "mcp-gateway" }} translations={{ en, de }} path="/servers" permissions={[…]} />,
};

// a test
const { router } = createModuleStoryRouter({ routes, product: { slug: "mcp-gateway" } });
expect(uncoveredRoutes(router, storyPaths)).toEqual([]);
```

`ModuleRoutesStory` answers `platform.fetch` with the browser's `fetch`
(MSW), unless `fetch` is given; `permissions`, `language`, `principal` and
`tenant` set the test platform. Lazy translations of `defineRoutes` are
not loaded: pass `translations` resolved for another language than English.

## End-to-end tests

`storybook build` writes MSW's worker next to `iframe.html`, and the worker
is registered relative to the page, so a static Storybook works from any
path. An end-to-end test opens `iframe.html?id=<story-id>&viewMode=story`
and drives the page with the story's data.
