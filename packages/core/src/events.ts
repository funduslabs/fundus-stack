import { z } from "zod";

/** A pseudonym (ADR 0015): `psn_` and 26 characters of lowercase Crockford base32. */
const PSEUDONYM_PATTERN = /^psn_[0-9a-hjkmnp-tv-z]{26}$/u;

/** Who acted for the actor, like `act` in the JWT (RFC 8693). */
export interface ActorDelegate {
  readonly sub: string;
}

/** An actor with an id of its own: everyone but `system`. */
export interface IdentifiedActor {
  readonly type: "user" | "service_account" | "operator";
  /** The id, or the pseudonym (`psn_…`) of a pseudonymised user (ADR 0015). */
  readonly id: string;
  readonly act?: ActorDelegate | undefined;
}

/** The service itself, without a caller. */
export interface SystemActor {
  readonly type: "system";
  readonly id?: never;
  readonly act?: ActorDelegate | undefined;
}

/** Who caused an event: ids only, never a name. */
export type Actor = IdentifiedActor | SystemActor;

/** One entry of an event's `audience`: a user, a team, the whole tenant, or whoever has a permission on a resource. */
export type EventAudience =
  | { kind: "user"; id: string }
  | { kind: "team"; id: string }
  | { kind: "tenant" }
  | { kind: "permission"; resource: string; permission: string };

/**
 * An event, as every service sends it and every webhook receives it
 * (`Webhooks and realtime`, Events). `data` carries ids, never email
 * addresses or names.
 */
export interface EventEnvelope<TType extends string = string, TData = unknown> {
  id: string;
  /** `<slug>.<resource>.<event>` of the publishing service, e.g. `platform.user.deleted`. */
  type: TType;
  tenantId: string;
  occurredAt: string;
  actor: Actor;
  data: TData;
  /** Who should see the event in realtime; absent: nobody. */
  audience?: readonly EventAudience[];
}

const actorDelegateSchema = z.strictObject({ sub: z.string().min(1) });

/**
 * zod schema of `Actor`. Refuses any other member, such as a name. A
 * pseudonym is the id of a `user` only, and nobody acts for it (ADR 0015).
 */
export const actorSchema = z.discriminatedUnion("type", [
  z
    .strictObject({
      type: z.enum(["user", "service_account", "operator"]),
      id: z.string().min(1),
      act: actorDelegateSchema.optional(),
    })
    .refine(
      (actor) =>
        !actor.id.startsWith("psn_") ||
        (actor.type === "user" && PSEUDONYM_PATTERN.test(actor.id) && actor.act === undefined),
      { message: "A pseudonymous actor is a user with a pseudonym (psn_…) as id and no act.", path: ["id"] },
    ),
  z.strictObject({ type: z.literal("system"), act: actorDelegateSchema.optional() }),
]);

const eventAudienceSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("user"), id: z.string() }),
  z.strictObject({ kind: z.literal("team"), id: z.string() }),
  z.strictObject({ kind: z.literal("tenant") }),
  z.strictObject({ kind: z.literal("permission"), resource: z.string(), permission: z.string() }),
]);

/** zod schema of `EventEnvelope`: exactly its members. */
export const eventEnvelopeSchema = z.strictObject({
  id: z.string().min(1),
  type: z.string().regex(/^[a-z][a-z0-9-]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/u),
  tenantId: z.string().min(1),
  occurredAt: z.iso.datetime({ offset: true }),
  actor: actorSchema,
  data: z.record(z.string(), z.unknown()),
  audience: z.array(eventAudienceSchema).optional(),
});
