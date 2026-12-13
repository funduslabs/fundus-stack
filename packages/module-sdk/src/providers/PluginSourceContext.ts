import { createContext } from "react";
import type { IPluginSource } from "../interfaces/IPluginSource.ts";

/** The registry of plugins `usePlugin` reads; the host provides it. */
export const PluginSourceContext = createContext<IPluginSource | undefined>(undefined);
