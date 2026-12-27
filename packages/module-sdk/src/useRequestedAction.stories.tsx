import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useLocation,
  useRouter,
} from "@tanstack/react-router";
import { type JSX, useState } from "react";
import { useRequestedAction } from "./useRequestedAction.ts";

/** A page that answers `create` and `archive`, with the address it is at. */
function NotebooksPage(): JSX.Element {
  const [created, setCreated] = useState(0);
  const [archived, setArchived] = useState(0);
  useRequestedAction("create", () => setCreated((count) => count + 1));
  useRequestedAction("archive", () => setArchived((count) => count + 1));
  const { searchStr } = useLocation();
  const { history } = useRouter();
  return (
    <>
      <p>{`created ${created}, archived ${archived}`}</p>
      <p>{`Address: ${searchStr === "" ? "no search" : searchStr}`}</p>
      <p>{`History entries: ${history.length}`}</p>
    </>
  );
}

/** A router at `path` with the page of notebooks. */
function Notebooks({ path }: { readonly path: string }): JSX.Element {
  const [router] = useState(() => {
    const rootRoute = createRootRoute();
    const notebooks = createRoute({
      getParentRoute: () => rootRoute,
      path: "/notebooks",
      component: NotebooksPage,
    });
    const history = createMemoryHistory({ initialEntries: [path] });
    return createRouter({ routeTree: rootRoute.addChildren([notebooks]), history });
  });
  return <RouterProvider router={router} />;
}

const meta: Meta<typeof Notebooks> = {
  title: "Hooks/useRequestedAction",
  parameters: { layout: "padded" },
  component: Notebooks,
  args: { path: "/notebooks?action=create&tab=shared" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The command menu asked the page to create a notebook. */
export const ActionRequested: IStory = {};

/** The address asks for an action the page does not answer. */
export const OtherAction: IStory = { args: { path: "/notebooks?action=delete" } };
