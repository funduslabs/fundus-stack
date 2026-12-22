import { z } from "zod";
import { secretsDocumentSchema } from "./secretsDocumentSchema.ts";
import { secretValueMetaSchema } from "./secretValueMetaSchema.ts";

/** Response `200` of `revealSecret` (POST /secrets/{id}/reveal). */
export const revealSecretResponse200Schema = z.intersection(
  secretsDocumentSchema,
  z.object({ meta: secretValueMetaSchema }),
);
