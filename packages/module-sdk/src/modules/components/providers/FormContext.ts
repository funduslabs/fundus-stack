import { type Context, createContext } from "react";

/** How often the surrounding `Form` was submitted; `undefined` outside a `Form`. */
export const FormContext: Context<number | undefined> = createContext<number | undefined>(undefined);
