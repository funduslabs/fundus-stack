import { z } from "zod";
import { actorDelegateSchema } from "./actorDelegateSchema.ts";

/** zod schema of `ISystemActor`: the service itself, without a caller. */
export const systemActorSchema: z.ZodObject<
  { type: z.ZodLiteral<"system">; act: z.ZodOptional<typeof actorDelegateSchema> },
  z.core.$strict
> = z.strictObject({ type: z.literal("system"), act: actorDelegateSchema.optional() });
