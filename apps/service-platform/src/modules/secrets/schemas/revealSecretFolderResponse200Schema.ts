import { z } from "zod";
import { secretFoldersDocumentSchema } from "./secretFoldersDocumentSchema.ts";
import { secretValueMetaSchema } from "./secretValueMetaSchema.ts";

/** Response `200` of `revealSecretFolder` (POST /secret-folders/{id}/reveal). */
export const revealSecretFolderResponse200Schema = z.intersection(
  secretFoldersDocumentSchema,
  z.object({ meta: secretValueMetaSchema }),
);
