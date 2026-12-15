import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { type JSX, Suspense, use, useState } from "react";
import { useDevHostRouter } from "../hooks/useDevHostRouter.ts";
import type { IDevHostProps } from "../interfaces/IDevHostProps.ts";
import type { ILoadedDevHostModule } from "../interfaces/ILoadedDevHostModule.ts";
import { TestPlatformProvider } from "../providers/TestPlatformProvider.tsx";
import { loadDevHostModule } from "../services/loadDevHostModule.ts";

/**
 * The development host of one module, which `pnpm dev` of a module opens
 * through the build preset: it loads the module configuration, checks it as
 * `app-platform` does, shows its pages, navigation and plugins, and lets the
 * developer change the permissions, the language and the theme.
 * @param props The slug and the `load` of the module.
 * @returns The development host.
 */
export function DevHost(props: IDevHostProps): JSX.Element {
  const [loaded] = useState(() => loadDevHostModule(props));
  return (
    <Suspense fallback={<p>{`Loading ${props.slug}…`}</p>}>
      <DevHostLoaded loaded={loaded} />
    </Suspense>
  );
}

/** The development host once the module is loaded and checked. */
function DevHostLoaded({ loaded }: { readonly loaded: Promise<ILoadedDevHostModule> }): JSX.Element | null {
  const module = use(loaded);
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  const current = useDevHostRouter(module, queryClient);
  if (current === undefined) return null;
  return (
    <TestPlatformProvider platform={module.test}>
      <QueryClientProvider client={queryClient}>
        {/* A new router mounts anew: RouterProvider loads only the router it mounted with. */}
        <RouterProvider key={current.key} router={current.router} />
      </QueryClientProvider>
    </TestPlatformProvider>
  );
}
