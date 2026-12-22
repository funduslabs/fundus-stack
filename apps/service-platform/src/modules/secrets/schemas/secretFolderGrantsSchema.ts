import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { toOneSchema } from "../../../schemas/toOneSchema.ts";
import { secretFolderGrantsAttributesSchema } from "./secretFolderGrantsAttributesSchema.ts";

/** The OpenAPI component `SecretFolderGrants`. */
export const secretFolderGrantsSchema = z.object({
  type: z.literal("secret-folder-grants"),
  id: idSchema,
  attributes: secretFolderGrantsAttributesSchema,
  relationships: z
    .object({
      /** The folder the right is given on. */
      folder: toOneSchema.optional(),
      /** The user, team or service account that holds it. */
      principal: toOneSchema.optional(),
    })
    .optional(),
  links: z.object({ self: z.string().optional() }).optional(),
});
