import { actorSchema } from "@fundusstack/core";
import { z } from "zod";
import { audienceSchema } from "./audienceSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `EventsCreateDocument`.
 */
export const eventsCreateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("events"),
    attributes: z.strictObject({
      /**
       * @example "mcp-gateway.virtual_server.created"
       */
      type: z.string().regex(new RegExp("^[a-z][a-z0-9-]*\\.[a-z][a-z0-9_]*\\.[a-z][a-z0-9_]*$", "u")),
      actor: actorSchema,
      occurredAt: timestampSchema,
      data: z.record(z.string(), z.unknown()),
      audience: z.array(audienceSchema).optional(),
    }),
  }),
});
