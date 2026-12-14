import { z } from "zod";

/** A pseudonym (ADR 0015): `psn_` and 26 characters of lowercase Crockford base32. */
const PSEUDONYM_PATTERN = /^psn_[0-9a-hjkmnp-tv-z]{26}$/u;

const actorDelegateSchema = z.strictObject({ sub: z.string().min(1) });

/**
 * zod schema of `Actor`. Refuses any other member, such as a name. A
 * pseudonym is the id of a `user` only, and nobody acts for it (ADR 0015).
 */
export const actorSchema: z.ZodDiscriminatedUnion<
  [
    z.ZodObject<
      {
        type: z.ZodEnum<{
          user: "user";
          service_account: "service_account";
          operator: "operator";
        }>;
        id: z.ZodString;
        act: z.ZodOptional<
          z.ZodObject<
            {
              sub: z.ZodString;
            },
            z.core.$strict
          >
        >;
      },
      z.core.$strict
    >,
    z.ZodObject<
      {
        type: z.ZodLiteral<"system">;
        act: z.ZodOptional<
          z.ZodObject<
            {
              sub: z.ZodString;
            },
            z.core.$strict
          >
        >;
      },
      z.core.$strict
    >,
  ],
  "type"
> = z.discriminatedUnion("type", [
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
