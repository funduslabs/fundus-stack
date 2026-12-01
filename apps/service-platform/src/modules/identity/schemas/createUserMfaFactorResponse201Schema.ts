import { z } from "zod";
import { mfaFactorsDocumentSchema } from "./mfaFactorsDocumentSchema.ts";
import { secretMetaSchema } from "../../../shared/schemas/secretMetaSchema.ts";

/**
 * Response 201 of `createUserMfaFactor`.
 */
export const createUserMfaFactorResponse201Schema = z.intersection(
  mfaFactorsDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
