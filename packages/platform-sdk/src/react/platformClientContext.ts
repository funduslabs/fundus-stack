import { createContext, type Context } from "react";
import type { PlatformClientScope } from "./interfaces/PlatformClientScope.ts";

/** The context `PlatformClientProvider` fills and the hooks read. */
export const platformClientContext: Context<PlatformClientScope | undefined> = createContext<
  PlatformClientScope | undefined
>(undefined);
