import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { toOneSchema } from "../../../schemas/toOneSchema.ts";
import { secretFoldersAttributesSchema } from "./secretFoldersAttributesSchema.ts";

/** The OpenAPI component `SecretFolders`. */
export const secretFoldersSchema = z.object({
  type: z.literal("secret-folders"),
  id: idSchema,
  attributes: secretFoldersAttributesSchema,
  relationships: z.object({ parent: toOneSchema.optional(), source: toOneSchema.optional() }).optional(),
  links: z.object({ self: z.string().optional() }).optional(),
});
