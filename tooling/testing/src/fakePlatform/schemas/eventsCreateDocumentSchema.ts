import { actorSchema } from "@funduslabs/core";
import { z } from "zod";

/** A prefixed id (`createId`). */
const idSchema = z.string().regex(/^[a-z]{3}_[A-Za-z0-9]+$/u);

/** One entry of an event's `audience` (ADR G-0012 §9.2). */
const audienceSchema = z.union([
  z.object({ kind: z.literal("user"), id: idSchema }),
  z.object({ kind: z.literal("team"), id: idSchema }),
  z.object({ kind: z.literal("tenant") }),
  z.object({
    kind: z.literal("permission"),
    resource: z.string().regex(/^[a-z0-9_/]+:[A-Za-z0-9_|=+-]+$/u),
    permission: z.string(),
  }),
]);

/**
 * zod schema of the `EventsCreateDocument` of `POST /events` (ADR G-0012
 * §5.3), the same rules as the platform's.
 */
export const eventsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("events"),
    id: idSchema,
    attributes: z.strictObject({
      type: z.string().regex(/^[a-z][a-z0-9-]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/u),
      actor: actorSchema,
      occurredAt: z.iso.datetime({ offset: true }),
      data: z.record(z.string(), z.unknown()),
      audience: z.array(audienceSchema).optional(),
    }),
  }),
});
