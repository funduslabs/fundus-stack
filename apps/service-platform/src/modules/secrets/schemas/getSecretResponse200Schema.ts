import { z } from "zod";
import { secretRightsMetaSchema } from "./secretRightsMetaSchema.ts";
import { secretsDocumentSchema } from "./secretsDocumentSchema.ts";

/** Response `200` of `getSecret` (GET /secrets/{id}). */
export const getSecretResponse200Schema = z.intersection(
  secretsDocumentSchema,
  z.object({ meta: secretRightsMetaSchema }),
);
