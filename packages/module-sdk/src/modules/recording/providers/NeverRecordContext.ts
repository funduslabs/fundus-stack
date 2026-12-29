import { type Context, createContext } from "react";

/** Whether the content is inside an active `NeverRecord`, also where a portal moves it elsewhere in the page. */
export const NeverRecordContext: Context<boolean> = createContext(false);
