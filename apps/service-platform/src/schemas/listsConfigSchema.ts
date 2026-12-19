import { z } from "zod";

/**
 * How permission-filtered lists (users, teams, service accounts) find the
 * rows the principal may see.
 */
export const listsConfigSchema = z
  .object({
    /**
     * The most ids a list reads with SpiceDB `LookupResources` and passes to
     * SQL. A principal who sees more gets a tenant-filtered SQL page whose
     * rows are checked in bulk instead; `0` always does that.
     */
    lookupLimit: z.number().int().nonnegative().default(1000),
  })
  .prefault({});
