import { z } from "zod";
import { actorSchema } from "./actorSchema.ts";
import { eventAudienceSchema } from "./eventAudienceSchema.ts";

/** zod schema of `EventEnvelope`: exactly its members. */
export const eventEnvelopeSchema: z.ZodObject<
  {
    id: z.ZodString;
    type: z.ZodString;
    tenantId: z.ZodString;
    occurredAt: z.ZodISODateTime;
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
    data: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    audience: z.ZodOptional<
      z.ZodArray<
        z.ZodDiscriminatedUnion<
          [
            z.ZodObject<
              {
                kind: z.ZodLiteral<"user">;
                id: z.ZodString;
              },
              z.core.$strict
            >,
            z.ZodObject<
              {
                kind: z.ZodLiteral<"team">;
                id: z.ZodString;
              },
              z.core.$strict
            >,
            z.ZodObject<
              {
                kind: z.ZodLiteral<"tenant">;
              },
              z.core.$strict
            >,
            z.ZodObject<
              {
                kind: z.ZodLiteral<"permission">;
                resource: z.ZodString;
                permission: z.ZodString;
              },
              z.core.$strict
            >,
          ],
          "kind"
        >
      >
    >;
    traceparent: z.ZodOptional<z.ZodString>;
  },
  z.core.$strict
> = z.strictObject({
  id: z.string().min(1),
  type: z.string().regex(/^[a-z][a-z0-9-]*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/u),
  tenantId: z.string().min(1),
  occurredAt: z.iso.datetime({ offset: true }),
  actor: actorSchema,
  data: z.record(z.string(), z.unknown()),
  audience: z.array(eventAudienceSchema).optional(),
  /**
   * W3C `traceparent` of the span that published the event (policy § 10.7
   * (3)); whoever handles the event links its span to it. Only between the
   * services of the installation: the platform removes it before an event
   * goes to a tenant subscription or the realtime channel.
   */
  traceparent: z
    .string()
    .regex(/^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$/u)
    .optional(),
});
