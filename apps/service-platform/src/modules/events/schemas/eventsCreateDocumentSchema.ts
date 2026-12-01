import { z } from "zod";
import { audienceSchema } from "./audienceSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `EventsCreateDocument`.
 */
export const eventsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("events"),
    /**
     * The event id from the product's outbox; retries send the same id.
     */
    id: idSchema,
    attributes: z.strictObject({
      /**
       * @example "mcp_gateway.virtual_server.created"
       */
      type: z.string().regex(new RegExp("^[a-z][a-z0-9_]*\\.[a-z0-9_.]+$", "u")),
      actor: z.object({
        type: z.enum(["user", "service_account", "product", "operator", "system"]).optional(),
        id: z.string().optional(),
        act: z.string().optional(),
      }),
      occurredAt: timestampSchema,
      data: z.record(z.string(), z.unknown()),
      audience: z.array(audienceSchema).optional(),
    }),
  }),
});
