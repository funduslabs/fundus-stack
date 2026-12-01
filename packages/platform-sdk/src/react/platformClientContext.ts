import { createContext } from "react";
import type { PlatformClientScope } from "./interfaces/PlatformClientScope.ts";

/** The context `PlatformClientProvider` fills and the hooks read. */
export const platformClientContext = createContext<PlatformClientScope | undefined>(undefined);
