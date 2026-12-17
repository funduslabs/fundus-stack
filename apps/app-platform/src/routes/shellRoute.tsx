import { createRoute } from "@tanstack/react-router";
import type { JSX } from "react";
import { Shell } from "../components/Shell.tsx";
import { NotificationsMenu } from "../modules/notifications/components/NotificationsMenu.tsx";
import { rootRoute } from "./rootRoute.tsx";

/**
 * The layout of the console, without a path of its own (id `shell`): the
 * frame with the notifications in its top bar, around the host's pages, the
 * modules' pages and the page not found, which `assembleRouteTree` puts
 * below it.
 */
export const shellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "shell",
  component: function ShellLayout(): JSX.Element {
    return <Shell actions={<NotificationsMenu />} />;
  },
});
