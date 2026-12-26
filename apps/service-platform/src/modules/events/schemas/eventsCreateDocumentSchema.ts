import { actorSchema } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import { audienceSchema } from "./audienceSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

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
      /**
       * W3C `traceparent` of the span that published the event. The platform's handling of the event links to it; without it, to the span of this request. It never reaches a tenant subscription or the realtime channel.
       *
       * @example "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
       */
      traceparent: z.string().regex(new RegExp("^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$", "u")).optional(),
    }),
  }),
});
