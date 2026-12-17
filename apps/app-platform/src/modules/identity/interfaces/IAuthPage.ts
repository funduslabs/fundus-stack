import type { AUTH_PATHS } from "../constants/AUTH_PATHS.ts";

/** A screen without the console, e.g. `signIn`. */
export type IAuthPage = keyof typeof AUTH_PATHS;
