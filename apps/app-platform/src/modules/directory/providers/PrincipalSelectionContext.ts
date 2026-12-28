import { createContext } from "react";
import type { IPrincipalSelection } from "../interfaces/IPrincipalSelection.ts";

/** What is open in the drawer of the page; `undefined` where rows open their own page. */
export const PrincipalSelectionContext = createContext<IPrincipalSelection | undefined>(undefined);
