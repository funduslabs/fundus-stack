import { z } from "zod";
import { audienceSchema } from "./audienceSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `FundusEvent`.
 */
export const fundusEventSchema = z.object({
  id: idSchema,
  /**
   * @example "user.deactivated"
   */
  type: z.string(),
  /**
   * @example "fundus-platform"
   */
  source: z.string(),
  tenantId: idSchema,
  actor: z.object({
    type: z.enum(["user", "service_account", "product", "operator", "system"]).optional(),
    id: z.string().optional(),
    act: z.string().optional(),
    /**
     * `true`: the user in `id` (or `act`) is a pseudonym, not a user id (ADR 0013).
     */
    pseudonymous: z.boolean().optional(),
  }),
  occurredAt: timestampSchema,
  /**
   * Ids and a short summary; no email addresses or names.
   */
  data: z.record(z.string(), z.unknown()),
  audience: z.array(audienceSchema).optional(),
});
