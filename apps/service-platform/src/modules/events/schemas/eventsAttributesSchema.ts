import { z } from "zod";
import { audienceSchema } from "./audienceSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `EventsAttributes`.
 */
export const eventsAttributesSchema = z.object({
  /**
   * @example "mcp_gateway.virtual_server.created"
   */
  type: z.string().optional(),
  /**
   * `fundus-<slug>` of the calling product, from the token.
   *
   * Read-only: set by the server, ignored in requests.
   *
   * @example "fundus-mcp-gateway"
   */
  source: z.string().optional(),
  /**
   * From the token.
   *
   * Read-only: set by the server, ignored in requests.
   */
  tenantId: idSchema.optional(),
  actor: z
    .object({
      type: z.enum(["user", "service_account", "product", "operator", "system"]).optional(),
      id: z.string().optional(),
      act: z.string().optional(),
      /**
       * `true`: the user in `id` (or `act`) is a pseudonym, not a user id (ADR 0013).
       */
      pseudonymous: z.boolean().optional(),
    })
    .optional(),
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
