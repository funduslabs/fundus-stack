import { z } from "zod";

/** zod schema of `IEventAudience`. */
export const eventAudienceSchema: z.ZodDiscriminatedUnion<
  [
    z.ZodObject<{ kind: z.ZodLiteral<"user">; id: z.ZodString }, z.core.$strict>,
    z.ZodObject<{ kind: z.ZodLiteral<"team">; id: z.ZodString }, z.core.$strict>,
    z.ZodObject<{ kind: z.ZodLiteral<"tenant"> }, z.core.$strict>,
    z.ZodObject<
      { kind: z.ZodLiteral<"permission">; resource: z.ZodString; permission: z.ZodString },
      z.core.$strict
    >,
  ],
  "kind"
> = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("user"), id: z.string() }),
  z.strictObject({ kind: z.literal("team"), id: z.string() }),
  z.strictObject({ kind: z.literal("tenant") }),
  z.strictObject({ kind: z.literal("permission"), resource: z.string(), permission: z.string() }),
]);
