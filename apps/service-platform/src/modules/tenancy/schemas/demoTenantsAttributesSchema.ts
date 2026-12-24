import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * A demo as the service that manages the demos sees it.
 *
 * The OpenAPI component `DemoTenantsAttributes`.
 */
export const demoTenantsAttributesSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  /**
   * Short name of the demo, a DNS label; unique in the installation.
   */
  slug: z.string().regex(new RegExp("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", "u")).optional(),
  /**
   * The full address of the demo, `host` or `host:port`.
   */
  host: z.string().optional(),
  /**
   * The states of every tenant, see `TenantsAttributes`.
   */
  status: z.enum(["setting_up", "active", "suspended", "deletion_due", "being_deleted"]).optional(),
  /**
   * `filling`: the service fills the demo in the name of invented people. `closing`: nobody acts in it any more. `handed_over`: its owner has it; also every demo an operator created.
   */
  phase: z.enum(["filling", "closing", "handed_over"]).optional(),
  /**
   * When the demo ends. Nothing happens by itself then.
   */
  expiresAt: timestampSchema.optional(),
  /**
   * From when on the demo can be handed over, 30 seconds after `closing` began; only while it is `closing`.
   */
  handOverAllowedAt: timestampSchema.optional(),
  /**
   * When the demo was marked for deletion; absent unless it is `deletion_due` or `being_deleted`.
   */
  markedForDeletionAt: timestampSchema.optional(),
  /**
   * From when on the final deletion can be started.
   */
  finalDeletionAllowedAt: timestampSchema.optional(),
  /**
   * While the demo is `being_deleted`: the slugs of the services that have not confirmed yet.
   */
  unconfirmedServices: z.array(z.string()).optional(),
  createdAt: timestampSchema.optional(),
  updatedAt: timestampSchema.optional(),
});
