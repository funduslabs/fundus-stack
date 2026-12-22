import { z } from "zod";
import { secretFoldersDocumentSchema } from "./secretFoldersDocumentSchema.ts";
import { secretRightsMetaSchema } from "./secretRightsMetaSchema.ts";

/** Response `200` of `getSecretFolder` (GET /secret-folders/{id}). */
export const getSecretFolderResponse200Schema = z.intersection(
  secretFoldersDocumentSchema,
  z.object({ meta: secretRightsMetaSchema }),
);
