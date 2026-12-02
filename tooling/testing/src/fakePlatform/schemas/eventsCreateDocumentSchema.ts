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

/** The actor of a delivered event: its type and id, or a pseudonymous user (ADR 0015). */
const actorSchema = z.union([
  z.object({
    type: z.enum(["user", "service_account", "product", "operator", "system"]),
    id: z.string().min(1),
    pseudonymous: z.literal(false).optional(),
  }),
  z.strictObject({
    type: z.literal("user"),
    id: z.string().regex(/^psn_[0-9a-hjkmnp-tv-z]{26}$/u),
    pseudonymous: z.literal(true),
  }),
]);

/**
 * zod schema of the `EventsCreateDocument` of `POST /events` (ADR G-0012
 * §5.3), as the platform validates it.
 */
export const eventsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("events"),
    id: idSchema,
    attributes: z.object({
      type: z.string().min(1),
      actor: actorSchema,
      occurredAt: z.iso.datetime({ offset: true }),
      data: z.record(z.string(), z.unknown()),
      audience: z.array(audienceSchema).optional(),
    }),
  }),
});
