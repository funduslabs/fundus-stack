import type { PlatformDatabase } from "./PlatformDatabase.ts";

/**
 * One open Drizzle transaction of the application role.
 */
export type PlatformTransaction = Parameters<Parameters<PlatformDatabase["transaction"]>[0]>[0];
