import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { objectRefSchema } from "../../../shared/schemas/objectRefSchema.ts";

/**
 * The OpenAPI component `Audience`.
 */
export const audienceSchema = z.union([
  z.object({
    kind: z.literal("user"),
    id: idSchema,
  }),
  z.object({
    kind: z.literal("team"),
    id: idSchema,
  }),
  z.object({
    kind: z.literal("tenant"),
  }),
  z.object({
    kind: z.literal("permission"),
    resource: objectRefSchema,
    permission: z.string(),
  }),
]);
