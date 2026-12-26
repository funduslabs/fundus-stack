import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { ISpiceDbContext } from "@fundusstack/authz";
import { spiceDbConnectionOf } from "../services/spiceDbConnectionOf.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * What the functions of `@fundusstack/authz` take to reach SpiceDB: its
 * address and preshared key, of `platform.spiceDb`.
 */
export const useSpiceDb: IMemoized<ISpiceDbContext> = memoize(() => ({
  spiceDb: spiceDbConnectionOf(usePlatformConfig()),
}));
