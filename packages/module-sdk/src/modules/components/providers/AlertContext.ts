import { type Context, createContext } from "react";

/** Whether a component is inside an `Alert`, where a `Link` takes the colour of the text. */
export const AlertContext: Context<boolean> = createContext(false);
