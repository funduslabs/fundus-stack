import { type Context, createContext } from "react";

/** Items inside a `SidebarGroup` render as list items; elsewhere (e.g. the footer) they do not. */
export const SidebarInListContext: Context<boolean> = createContext(false);
