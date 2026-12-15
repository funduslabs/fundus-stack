import { type Context, createContext } from "react";
import type { IAppShellContextValue } from "../interfaces/IAppShellContextValue.ts";

/** The state of the `AppShell` its parts read; `null` outside an `AppShell`. */
export const AppShellContext: Context<IAppShellContextValue | null> =
  createContext<IAppShellContextValue | null>(null);
