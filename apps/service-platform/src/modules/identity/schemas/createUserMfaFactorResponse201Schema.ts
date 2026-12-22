import { z } from "zod";
import { mfaFactorsDocumentSchema } from "./mfaFactorsDocumentSchema.ts";
import { credentialMetaSchema } from "../../../schemas/credentialMetaSchema.ts";

/**
 * Response 201 of `createUserMfaFactor`.
 */
export const createUserMfaFactorResponse201Schema = z.intersection(
  mfaFactorsDocumentSchema,
  z.object({
    meta: credentialMetaSchema,
  }),
);
