import { z } from "zod";

/**
 * A pseudonym (ADR 0015): `psn_` and 26 characters of lowercase Crockford
 * base32.
 */
const PSEUDONYM_PATTERN = /^psn_[0-9a-hjkmnp-tv-z]{26}$/u;

/**
 * The `actor` of the OpenAPI component `FundusEvent`. An actor marked
 * `pseudonymous` is a `user` whose `id` is a pseudonym, without `act`
 * (ADR 0015).
 */
export const actorSchema = z
  .object({
    type: z.enum(["user", "service_account", "product", "operator", "system"]).optional(),
    id: z.string().optional(),
    act: z.string().optional(),
    /**
     * `true`: `id` is a pseudonym (`psn_…`), not a user id (ADR 0015).
     */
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
