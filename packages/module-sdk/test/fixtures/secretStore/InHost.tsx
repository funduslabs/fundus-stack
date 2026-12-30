import { SecretField } from "@fundusstack/module-sdk";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useSearch,
} from "@tanstack/react-router";
import { type JSX, useState } from "react";

/** The page of a secret, in the place of the host's. */
function SecretPage(): JSX.Element {
  const search: Record<string, unknown> = useSearch({ strict: false });
  return <h1>{`Secret ${String(search["reference"])}`}</h1>;
}

/** The page of a product with the field. */
function ServerPage(): JSX.Element {
  return <SecretField value="secret://mcp/GITHUB_TOKEN" />;
}

/** The host's router with a page that shows a secret. */
export function InHost(): JSX.Element {
  const [router] = useState(() => {
    const rootRoute = createRootRoute();
    const getParentRoute = () => rootRoute;
    const server = createRoute({ getParentRoute, path: "/gateway/servers", component: ServerPage });
    const secret = createRoute({ getParentRoute, path: "/organization/secrets", component: SecretPage });
    return createRouter({
      routeTree: rootRoute.addChildren([server, secret]),
      history: createMemoryHistory({ initialEntries: ["/gateway/servers"] }),
    });
  });
  return <RouterProvider router={router} />;
}
