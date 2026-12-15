import { useContext } from "react";
import { AppShellDrawerContext } from "../providers/AppShellDrawerContext.ts";

/**
 * Whether the sidebar renders in the mobile drawer, which has a title and a close button of its own.
 *
 * @returns `true` inside the drawer of an `AppShell`.
 */
export function useInAppShellDrawer(): boolean {
  return useContext(AppShellDrawerContext);
}
