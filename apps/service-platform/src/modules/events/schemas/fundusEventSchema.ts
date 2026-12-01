import { z } from "zod";
import { actorSchema } from "./actorSchema.ts";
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
  actor: actorSchema,
  occurredAt: timestampSchema,
  /**
   * Ids and a short summary; no email addresses or names.
   */
  data: z.record(z.string(), z.unknown()),
  audience: z.array(audienceSchema).optional(),
});
