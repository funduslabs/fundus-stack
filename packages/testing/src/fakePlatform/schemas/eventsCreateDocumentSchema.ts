import { actorSchema } from "@fundusstack/core";
import { z } from "zod";

/** The id of a resource, a UUID. */
const idSchema = z.uuid();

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
export const eventsCreateDocumentSchema: z.ZodObject<{
  data: z.ZodObject<
    {
      type: z.ZodLiteral<"events">;
      attributes: z.ZodObject<
        {
          type: z.ZodString;
          actor: z.ZodDiscriminatedUnion<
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
          >;
          occurredAt: z.ZodISODateTime;
          data: z.ZodRecord<z.ZodString, z.ZodUnknown>;
          audience: z.ZodOptional<
            z.ZodArray<
              z.ZodUnion<
                readonly [
                  z.ZodObject<{
                    kind: z.ZodLiteral<"user">;
                    id: z.ZodUUID;
                  }>,
                  z.ZodObject<{
                    kind: z.ZodLiteral<"team">;
                    id: z.ZodUUID;
                  }>,
                  z.ZodObject<{
                    kind: z.ZodLiteral<"tenant">;
                  }>,
                  z.ZodObject<{
                    kind: z.ZodLiteral<"permission">;
                    resource: z.ZodString;
                    permission: z.ZodString;
                  }>,
                ]
              >
            >
          >;
          traceparent: z.ZodOptional<z.ZodString>;
        },
        z.core.$strict
      >;
    },
    z.core.$strict
  >;
}> = z.object({
  data: z.strictObject({
    type: z.literal("events"),
    attributes: z.strictObject({
      type: z.string().regex(/^[a-z][a-z0-9-]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/u),
      actor: actorSchema,
      occurredAt: z.iso.datetime({ offset: true }),
      data: z.record(z.string(), z.unknown()),
      audience: z.array(audienceSchema).optional(),
      traceparent: z
        .string()
        .regex(/^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$/u)
        .optional(),
    }),
  }),
});
