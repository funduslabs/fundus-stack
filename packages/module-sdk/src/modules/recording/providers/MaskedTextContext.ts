import { type Context, createContext } from "react";

/** Whether a fixed text is shown without its mark, because where it stands tells what a person chose. */
export const MaskedTextContext: Context<boolean> = createContext(false);
