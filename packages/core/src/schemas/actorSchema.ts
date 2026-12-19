import { z } from "zod";
import { identifiedActorSchema } from "./identifiedActorSchema.ts";
import { systemActorSchema } from "./systemActorSchema.ts";

/**
 * zod schema of `Actor`. Refuses any other member, such as a name. A
 * pseudonym is the id of a `user` only, and nobody acts for it (ADR 0015).
 */
export const actorSchema: z.ZodDiscriminatedUnion<
  [typeof identifiedActorSchema, typeof systemActorSchema],
  "type"
> = z.discriminatedUnion("type", [identifiedActorSchema, systemActorSchema]);
