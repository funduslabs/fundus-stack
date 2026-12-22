import { z } from "zod";
import { secretFoldersDocumentSchema } from "./secretFoldersDocumentSchema.ts";
import { secretImportMetaSchema } from "./secretImportMetaSchema.ts";

/** Response `200` of `importSecretFolder` (POST /secret-folders/{id}/import). */
export const importSecretFolderResponse200Schema = z.intersection(
  secretFoldersDocumentSchema,
  z.object({ meta: secretImportMetaSchema }),
);
