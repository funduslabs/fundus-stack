import { type Context, createContext } from "react";
import type { IUiTranslate } from "../interfaces/IUiTranslate.ts";

/** The UI kit's texts in the page's language; `null` outside a `UiTranslationProvider`. */
export const UiTranslationContext: Context<IUiTranslate | null> = createContext<IUiTranslate | null>(null);
