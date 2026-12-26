import { z } from "zod";

/** zod schema of `IActorDelegate`: who acted for the actor, like `act` in the JWT (RFC 8693). */
export const actorDelegateSchema: z.ZodObject<{ sub: z.ZodString }, z.core.$strict> = z.strictObject({
  sub: z.string().min(1),
});
