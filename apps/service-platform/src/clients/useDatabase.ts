import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createDatabase } from "../repositories/createDatabase.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import { reportNestedConnection } from "../services/reportNestedConnection.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** The connection pool of the application role; connections open on first use. */
export const useDatabase: IMemoized<IPlatformDatabase> = memoize(() =>
  createDatabase({ ...usePlatformConfig().database, onNested: reportNestedConnection }),
);
