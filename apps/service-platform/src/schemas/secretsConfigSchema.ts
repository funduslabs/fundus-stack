import { z } from "zod";

/** The secret store of the tenants. */
export const secretsConfigSchema = z
  .object({
    /** The most folders and secrets, together, that one tenant can have. */
    maxEntriesPerTenant: z.number().int().positive().default(10_000),
  })
  .prefault({});
