import type { IPlatformDatabase } from "./IPlatformDatabase.ts";

/**
 * One open Drizzle transaction of the application role.
 */
export type IPlatformTransaction = Parameters<Parameters<IPlatformDatabase["transaction"]>[0]>[0];
