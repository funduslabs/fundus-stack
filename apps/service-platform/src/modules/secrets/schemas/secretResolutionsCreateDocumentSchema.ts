import { secretUriSchema } from "@fundusstack/server-sdk/secrets";
import { z } from "zod";
import { RESOLUTION_LIMIT } from "../constants/RESOLUTION_LIMIT.ts";
import { secretNameSchema } from "./secretNameSchema.ts";

/** The OpenAPI component `SecretResolutionsCreateDocument`. */
export const secretResolutionsCreateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-resolutions"),
    attributes: z.strictObject({
      entries: z
        .array(
          z.union([
            z.strictObject({
              reference: z
                .string()
                .max(700)
                .refine((value) => secretUriSchema.safeParse(value).success, {
                  message: "Use secret://<folder>/<NAME>.",
                }),
            }),
            z.strictObject({ declaredName: secretNameSchema }),
          ]),
        )
        .min(1)
        .max(RESOLUTION_LIMIT),
    }),
  }),
});
