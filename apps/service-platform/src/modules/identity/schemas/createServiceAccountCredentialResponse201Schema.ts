import { z } from "zod";
import { serviceAccountCredentialsDocumentSchema } from "./serviceAccountCredentialsDocumentSchema.ts";
import { credentialMetaSchema } from "../../../schemas/credentialMetaSchema.ts";

/**
 * Response 201 of `createServiceAccountCredential`: `meta.credential` is only there for a `secret`.
 */
export const createServiceAccountCredentialResponse201Schema = z.intersection(
  serviceAccountCredentialsDocumentSchema,
  z.object({
    meta: credentialMetaSchema.partial(),
  }),
);
