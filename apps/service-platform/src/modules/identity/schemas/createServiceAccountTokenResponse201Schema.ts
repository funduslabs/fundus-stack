import { z } from "zod";
import { apiTokensDocumentSchema } from "./apiTokensDocumentSchema.ts";
import { secretMetaSchema } from "../../../shared/schemas/secretMetaSchema.ts";

/**
 * Response 201 of `createServiceAccountToken`.
 */
export const createServiceAccountTokenResponse201Schema = z.intersection(
  apiTokensDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
