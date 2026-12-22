import { z } from "zod";
import { secretMetaSchema } from "../../../schemas/secretMetaSchema.ts";
import { secretsDocumentSchema } from "./secretsDocumentSchema.ts";

/** Response `200` of `revealSecret` (POST /secrets/{id}/reveal). */
export const revealSecretResponse200Schema = z.intersection(
  secretsDocumentSchema,
  z.object({ meta: secretMetaSchema }),
);
