import { actorSchema } from "@fundusstack/core";
import { z } from "zod";
import { audienceSchema } from "./audienceSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `EventsAttributes`.
 */
export const eventsAttributesSchema = z.object({
  /**
   * @example "mcp-gateway.virtual_server.created"
   */
  type: z.string().optional(),
  /**
   * From the token.
   *
   * Read-only: set by the server, ignored in requests.
   */
  tenantId: idSchema.optional(),
  actor: actorSchema.optional(),
  occurredAt: timestampSchema.optional(),
  /**
   * Ids and a short summary; no email addresses or names.
   */
  data: z.record(z.string(), z.unknown()).optional(),
  audience: z.array(audienceSchema).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  receivedAt: timestampSchema.optional(),
});
