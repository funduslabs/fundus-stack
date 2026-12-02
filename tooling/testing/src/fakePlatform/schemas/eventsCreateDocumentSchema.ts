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

/** A pseudonym (ADR 0015): `psn_` and 26 characters of lowercase Crockford base32. */
const PSEUDONYM_PATTERN = /^psn_[0-9a-hjkmnp-tv-z]{26}$/u;

/** The actor of a delivered event, as the platform accepts it; a pseudonymous one is a user with a pseudonym and no `act`. */
const actorSchema = z
  .object({
    type: z.enum(["user", "service_account", "product", "operator", "system"]).optional(),
    id: z.string().optional(),
    act: z.string().optional(),
    pseudonymous: z.boolean().optional(),
  })
  .refine(
    (actor) =>
      actor.pseudonymous !== true ||
      (actor.type === "user" && PSEUDONYM_PATTERN.test(actor.id ?? "") && actor.act === undefined),
    {
      message: "A pseudonymous actor is a user with a pseudonym (psn_…) as id and no act.",
      path: ["pseudonymous"],
    },
  );

/**
 * zod schema of the `EventsCreateDocument` of `POST /events` (ADR G-0012
 * §5.3), the same rules as the platform's.
 */
export const eventsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("events"),
    id: idSchema,
    attributes: z.strictObject({
      type: z.string().regex(/^[a-z][a-z0-9_]*\.[a-z0-9_.]+$/u),
      actor: actorSchema,
      occurredAt: z.iso.datetime({ offset: true }),
      data: z.record(z.string(), z.unknown()),
      audience: z.array(audienceSchema).optional(),
    }),
  }),
});
