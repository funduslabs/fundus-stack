import { z } from "zod";
import { secretMetaSchema } from "../../../schemas/secretMetaSchema.ts";
import { secretFoldersDocumentSchema } from "./secretFoldersDocumentSchema.ts";

/** Response `200` of `revealSecretFolder` (POST /secret-folders/{id}/reveal). */
export const revealSecretFolderResponse200Schema = z.intersection(
  secretFoldersDocumentSchema,
  z.object({ meta: secretMetaSchema }),
);
