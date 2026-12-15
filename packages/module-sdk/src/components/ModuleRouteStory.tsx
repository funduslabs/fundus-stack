import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { type JSX, Suspense, use, useState } from "react";
import type { ICreateModulePagesRouterArgs } from "../interfaces/ICreateModulePagesRouterArgs.ts";
import type { IModulePagesRouter } from "../interfaces/IModulePagesRouter.ts";
import { TestPlatformProvider } from "../providers/TestPlatformProvider.tsx";
import { createModulePagesRouter } from "../services/createModulePagesRouter.ts";

/**
 * Renders a page of a module configuration as the host would at
 * `/<slug><path>`: the module checked and registered in a test platform,
 * its route with loaders, lazy component and search parameters, the router,
 * query client, platform object, event bus, language, theme and plugins.
 * One story per route keeps every page reachable without the host, its
 * service or a sign-in:
 *
 * ```tsx
 * export const BlockedServers: Story = {
 *   render: () => <ModuleRouteStory module={module} path="/servers?status=blocked" permissions={["mcp-gateway.use"]} />,
 * };
 * ```
 * @param props The module configuration, the path and the test platform or its arguments.
 * @returns The page, once the module is registered and its pages are loaded.
 */
export function ModuleRouteStory(props: ICreateModulePagesRouterArgs): JSX.Element {
  const [created] = useState(() => createModulePagesRouter(props));
  return (
    <Suspense fallback={null}>
      <LoadedRouter created={created} />
    </Suspense>
  );
}

/** The router once it is created. */
function LoadedRouter({ created }: { readonly created: Promise<IModulePagesRouter> }): JSX.Element {
  const { router, queryClient, test } = use(created);
  return (
    <TestPlatformProvider platform={test}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </TestPlatformProvider>
  );
}
