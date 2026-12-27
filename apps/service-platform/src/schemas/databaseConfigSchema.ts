import { durationSchema } from "@fundusstack/server-sdk/config";
import { z } from "zod";

/** PostgreSQL: the service's schema `platform` and its two roles. */
export const databaseConfigSchema = z.object({
  /** Connection URL of the application role: no owner of the tables, no `BYPASSRLS`. */
  url: z.string().min(1),
  /** Connection URL of the owner role, which runs the migrations and grants the application role its rights. */
  ownerUrl: z.string().min(1),
  /** Maximum number of connections of the application role. */
  poolSize: z.number().int().positive().default(10),
  /** How long a query or transaction waits for one of them before it fails with `503` `database_unavailable`. */
  connectionWait: durationSchema.prefault("10s"),
});
