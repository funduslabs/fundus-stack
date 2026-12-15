import { type Context, createContext } from "react";

/** Whether the sidebar renders in the mobile drawer of the `AppShell`. */
export const AppShellDrawerContext: Context<boolean> = createContext(false);
