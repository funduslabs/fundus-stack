import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";
import { secretRightSchema } from "./secretRightSchema.ts";

/** The OpenAPI component `SecretFolderGrantsAttributes`. */
export const secretFolderGrantsAttributesSchema = z.object({
  right: secretRightSchema.optional(),
  /** For a team: whether members of its subteams hold the right too. */
  shouldIncludeSubteams: z.boolean().optional(),
  /** The path of the folder the right is given on: the folder of the request, or one above. */
  path: z.string().optional(),
  createdAt: timestampSchema.optional(),
});
