import { type IMemoized, memoize } from "@fundusstack/core";
import type { SpiceDbConnection } from "@fundusstack/authz";
import { spiceDbConnectionOf } from "../services/spiceDbConnectionOf.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** Where SpiceDB is and its preshared key, of `platform.spiceDb`; used through `@fundusstack/authz`. */
export const useSpiceDb: IMemoized<SpiceDbConnection> = memoize(() =>
  spiceDbConnectionOf(usePlatformConfig()),
);
