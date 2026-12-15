import { createContext, type Context } from "react";
import type { IPlatformClientScope } from "../interfaces/IPlatformClientScope.ts";

/** The context `PlatformClientProvider` fills and the hooks read. */
export const PlatformClientContext: Context<IPlatformClientScope | undefined> = createContext<
  IPlatformClientScope | undefined
>(undefined);
