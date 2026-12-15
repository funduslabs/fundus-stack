import { defineModule, type ICreateModuleRoutes, platformRoutes } from "@fundusstack/module-sdk";
import { createModulePagesRoute } from "@fundusstack/module-sdk/host";
import { createTestPlatform } from "@fundusstack/module-sdk/testing";
import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import mcpGateway from "./fixtures/mcpGateway/module.ts";
import { register, testRegistry } from "./registryHelpers.ts";

// TanStack Router restores the scroll position, which jsdom does not implement.
beforeAll(() => {
  window.scrollTo = () => {};
});

const { platform } = createTestPlatform({ module: { slug: "mcp-gateway" } });

describe("createModulePagesRoute", () => {
  it("mounts the pages of the plugins of platformRoutes below /<slug>", async () => {
    const registry = testRegistry(["mcp-gateway.use"]);
    await register(registry, defineModule({ ...mcpGateway, platform: "^3" }));
    const pages = await Promise.all(registry.resolve(platformRoutes).flatMap(({ load }) => load?.() ?? []));
    const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()();
    const route = createModulePagesRoute({ parentRoute: rootRoute, platform, pages });
    if (!route.isOk) throw route.error;
    const router = createRouter({
      routeTree: rootRoute.addChildren([route.value]),
      history: createMemoryHistory({ initialEntries: ["/mcp-gateway/approvals"] }),
      context: { queryClient: new QueryClient() },
    });
    render(<RouterProvider router={router} />);
    expect((await screen.findByRole("heading")).textContent).toBe("Approvals");
  });

  it("refuses pages outside /<slug>, pages that are not a function and pages that throw, without throwing", () => {
    const parentRoute = createRootRoute();
    const ownRoot = createRootRoute();
    const outside = createRoute({ getParentRoute: () => ownRoot, path: "admin" });
    const refused: ICreateModuleRoutes[] = [
      () => [outside],
      (moduleRoute) => [
        createRoute({ getParentRoute: () => moduleRoute, path: "items" }).addChildren([outside]),
      ],
      () => [ownRoot],
    ];
    for (const page of refused) {
      const route = createModulePagesRoute({ parentRoute, platform, pages: [page] });
      expect(route.isOk ? undefined : route.error.message).toMatch(
        /Every route of mcp-gateway must be a child/,
      );
    }
    const notAFunction = createModulePagesRoute({ parentRoute, platform, pages: [{ routes: [] }] });
    expect(notAFunction.isOk ? undefined : notAFunction.error.message).toBe(
      "A plugin of platform.routes of mcp-gateway did not load a function.",
    );
    const throwing = createModulePagesRoute({
      parentRoute,
      platform,
      pages: [
        () => {
          throw new Error("no routes");
        },
      ],
    });
    expect(throwing.isOk ? undefined : throwing.error.message).toBe(
      "The routes of mcp-gateway could not be created: Error: no routes",
    );
    const notAList = createModulePagesRoute({ parentRoute, platform, pages: [() => ({}) as never] });
    expect(notAList.isOk ? undefined : notAList.error.message).toMatch(/are not a list/);
  });
});
