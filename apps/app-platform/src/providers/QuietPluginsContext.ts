import { createContext } from "react";

/** Whether plugins have no place of their own here, so nothing shows while one loads or after it failed. */
export const QuietPluginsContext = createContext(false);
