import { z } from "zod";
import { secretRightSchema } from "./secretRightSchema.ts";

/** The OpenAPI component `SecretFolderGrantsCreateDocument`. */
export const secretFolderGrantsCreateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-folder-grants"),
    attributes: z.strictObject({
      right: secretRightSchema,
      /** For teams only. */
      shouldIncludeSubteams: z.boolean().optional(),
    }),
    relationships: z.strictObject({
      principal: z.strictObject({
        data: z.strictObject({
          type: z.enum(["users", "teams", "service-accounts"]),
          /** The UUID, or the slug of a service of the installation for its service account. */
          id: z.string().min(1).max(100),
        }),
      }),
    }),
  }),
});
