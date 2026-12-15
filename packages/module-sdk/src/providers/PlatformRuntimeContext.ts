import { createContext, type Context } from "react";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";

/** The event bus and the preferences of the page, which the host provides. */
export const PlatformRuntimeContext: Context<IPlatformRuntime | undefined> = createContext<
  IPlatformRuntime | undefined
>(undefined);
