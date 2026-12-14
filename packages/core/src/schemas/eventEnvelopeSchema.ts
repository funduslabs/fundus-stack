import { z } from "zod";
import { actorSchema } from "./actorSchema.ts";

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
