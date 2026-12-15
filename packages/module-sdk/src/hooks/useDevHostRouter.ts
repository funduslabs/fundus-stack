import type { QueryClient } from "@tanstack/react-query";
import type { AnyRouter } from "@tanstack/react-router";
import { useEffect, useState, useSyncExternalStore } from "react";
import { platformRoutes } from "../extensionPoints/platformRoutes.ts";
import type { IDevHostRouter } from "../interfaces/IDevHostRouter.ts";
import type { ILoadedDevHostModule } from "../interfaces/ILoadedDevHostModule.ts";
import { createDevHostRouter } from "../services/createDevHostRouter.tsx";

/**
 * The router of the development host, created again whenever the module's
 * enabled `platformRoutes` plugins change, as the host builds its router
 * again on a change of access.
 * @param loaded The loaded module.
 * @param queryClient The query client of the router context.
 * @returns The router with a key that changes with it, `undefined` while the pages load.
 */
export function useDevHostRouter(
  loaded: ILoadedDevHostModule,
  queryClient: QueryClient,
): IDevHostRouter | undefined {
  const { test, slug } = loaded;
  const plugins = useSyncExternalStore(test.registry.subscribe, () => test.registry.resolve(platformRoutes));
  const [router, setRouter] = useState<IDevHostRouter>();
  useEffect(() => {
    let isCurrent = true;
    const mount = (created: AnyRouter) =>
      setRouter((previous) => ({ router: created, key: (previous?.key ?? 0) + 1 }));
    const own = plugins.filter((plugin) => plugin.module.slug === slug);
    void Promise.all(own.map(async (plugin) => plugin.load?.())).then(
      (pages) => {
        if (isCurrent) mount(createDevHostRouter({ loaded, pages, queryClient }));
      },
      (error: unknown) => {
        const pagesError = `The pages of ${slug} could not be loaded: ${String(error)}`;
        if (isCurrent) mount(createDevHostRouter({ loaded, pages: [], queryClient, pagesError }));
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [plugins, loaded, queryClient, slug]);
  return router;
}
