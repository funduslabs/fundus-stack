import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { useRequestedAction } from "@fundusstack/module-sdk";

afterEach(cleanup);

function NotebooksPage() {
  const [created, setCreated] = useState(0);
  const [archived, setArchived] = useState(0);
  useRequestedAction("create", () => setCreated((count) => count + 1));
  useRequestedAction("archive", () => setArchived((count) => count + 1));
  return <p>{`created ${created}, archived ${archived}`}</p>;
}

/** A router at `path` with one page that answers `create` and `archive`. */
function renderAt(path: string) {
  const rootRoute = createRootRoute();
  const notebooks = createRoute({
    getParentRoute: () => rootRoute,
    path: "/notebooks",
    component: NotebooksPage,
  });
  const history = createMemoryHistory({ initialEntries: [path] });
  const router = createRouter({ routeTree: rootRoute.addChildren([notebooks]), history });
  render(<RouterProvider router={router} />);
  return history;
}

describe("useRequestedAction", () => {
  it("answers the requested action once and removes it from the address", async () => {
    const history = renderAt("/notebooks?action=create&tab=shared");
    await screen.findByText("created 1, archived 0");
    await waitFor(() => expect(history.location.search).toBe("?tab=shared"));
    expect(history.length).toBe(1);
    expect(screen.getByText("created 1, archived 0")).toBeDefined();
  });

  it("does nothing without the parameter or for another action", async () => {
    const history = renderAt("/notebooks?action=delete");
    await screen.findByText("created 0, archived 0");
    expect(history.location.search).toBe("?action=delete");
  });
});
