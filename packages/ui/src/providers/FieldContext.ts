import { type Context, createContext } from "react";
import type { IFieldContextValue } from "../interfaces/IFieldContextValue.ts";

/** The ids and state of the surrounding `Field`; `null` outside a `Field`. */
export const FieldContext: Context<IFieldContextValue | null> = createContext<IFieldContextValue | null>(
  null,
);
