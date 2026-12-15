import { z } from "zod";
import { serviceAccountCredentialsDocumentSchema } from "./serviceAccountCredentialsDocumentSchema.ts";
import { secretMetaSchema } from "../../../shared/schemas/secretMetaSchema.ts";

/**
 * Response 201 of `createServiceAccountCredential`: `meta.secret` is only there for a `secret`.
 */
export const createServiceAccountCredentialResponse201Schema = z.intersection(
  serviceAccountCredentialsDocumentSchema,
  z.object({
    meta: secretMetaSchema.partial(),
  }),
);
