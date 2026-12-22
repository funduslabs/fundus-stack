import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { entryPathSchema } from "./entryPathSchema.ts";

/** The OpenAPI component `SecretFoldersCreateDocument`. */
export const secretFoldersCreateDocumentSchema = z.object({
  data: z
    .strictObject({
      type: z.literal("secret-folders"),
      attributes: z.strictObject({
        /** One segment of the path. */
        name: z
          .string()
          .min(1)
          .max(100)
          .regex(/^(?!\.{1,2}$)[A-Za-z0-9_.-]+$/u),
        /** Only with a source: the path in it the folder stands for, `/` when it is left out. */
        sourcePath: entryPathSchema.optional(),
      }),
      relationships: z
        .strictObject({
          source: z.strictObject({
            data: z.strictObject({ type: z.literal("secret-sources"), id: idSchema }),
          }),
        })
        .optional(),
    })
    .refine((data) => data.attributes.sourcePath === undefined || data.relationships !== undefined, {
      message: "Name the source this path is in.",
      path: ["relationships"],
    }),
});
