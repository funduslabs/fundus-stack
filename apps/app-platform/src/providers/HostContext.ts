import { createContext } from "react";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";

/** The host's state for its own components; `HostProvider` provides it, `useHost` reads it. */
export const HostContext = createContext<IHostContextValue | undefined>(undefined);
