import { createContext } from "react";
import type { IProductFocus } from "../interfaces/IProductFocus.ts";

/** The product the top bar has selected; `ProductFocusProvider` provides it. */
export const ProductFocusContext = createContext<IProductFocus>({ focused: undefined, focus: () => {} });
