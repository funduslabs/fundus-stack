import { z } from "zod";

/**
 * The JSON:API envelope of `POST /mails`: a resource of type `mails`. Its ID
 * and attributes are checked by `mailSchema`.
 */
export const mailDocumentSchema: z.ZodObject<{
  data: z.ZodObject<{
    type: z.ZodLiteral<"mails">;
    id: z.ZodUnknown;
    attributes: z.ZodRecord<z.ZodString, z.ZodUnknown>;
  }>;
}> = z.object({
  data: z.object({
    type: z.literal("mails"),
    id: z.unknown(),
    attributes: z.record(z.string(), z.unknown()),
  }),
});
