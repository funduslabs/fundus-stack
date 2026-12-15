import { type Context, createContext } from "react";

/** Whether a `TooltipProvider` is above, so a `Tooltip` does not add one of its own. */
export const TooltipProviderContext: Context<boolean> = createContext(false);
