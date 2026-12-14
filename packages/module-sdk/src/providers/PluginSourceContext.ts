import { createContext, type Context } from "react";
import type { IPluginSource } from "../interfaces/IPluginSource.ts";

/** The registry of plugins `usePlugin` reads; the host provides it. */
export const PluginSourceContext: Context<IPluginSource | undefined> = createContext<
  IPluginSource | undefined
>(undefined);
