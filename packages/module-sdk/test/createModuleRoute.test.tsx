import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { defineRoutes, type ModuleRouterContext, useLanguage, usePlatform } from "@fundusstack/module-sdk";
import { createTestPlatform } from "@fundusstack/module-sdk/testing";
import { createModuleRoute, PlatformRuntimeProvider } from "@fundusstack/module-sdk/host";

// TanStack Router restores the scroll position, which jsdom does not implement.
beforeAll(() => {
  window.scrollTo = () => {};
});

/** The module's own texts, in the language of the user. */
const TITLES = { en: "Items of", de: "Einträge von" } as const;

function ItemsPage() {
  const { tenant } = usePlatform();
  const language = useLanguage();
  const { count } = itemsRoute.useLoaderData();
  return <h1>{`${TITLES[language]} ${tenant.name}: ${count}`}</h1>;
}

let itemsRoute: ReturnType<typeof createItemsRoute>;
function createItemsRoute(parentRoute: Parameters<Parameters<typeof defineRoutes>[0]>[0]) {
  return createRoute({
    getParentRoute: () => parentRoute,
    path: "items",
    // Loaders get the product's platform object from the router context.
    loader: async ({ context }) => {
      const response = await context.platform.fetch("/api/sample/v1/items");
      const { data } = (await response.json()) as { data: unknown[] };
      return { count: data.length, hasQueryClient: context.queryClient instanceof QueryClient };
    },
    component: lazyRouteComponent(() => Promise.resolve({ default: ItemsPage })),
  });
}

const sampleRoutes = defineRoutes((parentRoute) => {
  itemsRoute = createItemsRoute(parentRoute);
  return [itemsRoute];
});

const test = createTestPlatform({
  language: "de",
  tenant: { name: "Acme" },
  fetch: () => Response.json({ data: [1, 2, 3] }),
});

function hostRouter(routes: unknown, path: string) {
  const { platform } = test;
  const rootRoute = createRootRouteWithContext<Pick<ModuleRouterContext, "queryClient">>()({
    component: () => <Outlet />,
  });
  const productRoute = createModuleRoute({ parentRoute: rootRoute, routes, platform });
  return createRouter({
    routeTree: rootRoute.addChildren([productRoute]),
    history: createMemoryHistory({ initialEntries: [path] }),
    context: { queryClient: new QueryClient() },
  });
}

describe("createModuleRoute", () => {
  it("mounts the module's routes below /<slug> with the platform in context and in usePlatform()", async () => {
    const router = hostRouter(sampleRoutes, "/sample/items");
    render(
      <PlatformRuntimeProvider runtime={test.runtime}>
        <RouterProvider router={router} />
      </PlatformRuntimeProvider>,
    );
    expect((await screen.findByRole("heading")).textContent).toBe("Einträge von Acme: 3");
    expect(router.state.matches.at(-1)?.loaderData).toEqual({ count: 3, hasQueryClient: true });
  });

  it("refuses an export that is not a defineRoutes result of the shared SDK", () => {
    expect(() => hostRouter({ createRoutes: () => [] }, "/")).toThrow(
      /not a defineRoutes result of the shared @fundusstack\/module-sdk/,
    );
  });

  it("refuses routes that are not children of the product route", () => {
    const ownRoot = createRootRouteWithContext<ModuleRouterContext>()();
    const outside = createRoute({ getParentRoute: () => ownRoot, path: "admin" });
    const routes = defineRoutes(() => [outside]);
    expect(() => hostRouter(routes, "/")).toThrow(/must be a child of the route the host passes/);
    const nested = defineRoutes((parentRoute) => {
      const items = createRoute({ getParentRoute: () => parentRoute, path: "items" });
      return [items.addChildren([outside])];
    });
    expect(() => hostRouter(nested, "/")).toThrow(/must be a child/);
    const rootOnly = defineRoutes(() => [ownRoot]);
    expect(() => hostRouter(rootOnly, "/")).toThrow(/must be a child/);
  });
});
