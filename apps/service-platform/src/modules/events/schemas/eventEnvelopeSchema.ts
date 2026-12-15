import { actorSchema } from "@fundusstack/core";
import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";
import { audienceSchema } from "./audienceSchema.ts";

/**
 * The OpenAPI component `EventEnvelope`.
 */
export const eventEnvelopeSchema = z.object({
  id: idSchema,
  /**
   * @example "platform.user.deactivated"
   */
  type: z.string(),
  tenantId: idSchema,
  actor: actorSchema,
  occurredAt: timestampSchema,
  /**
   * Ids and a short summary; no email addresses or names.
   */
  data: z.record(z.string(), z.unknown()),
  audience: z.array(audienceSchema).optional(),
});
