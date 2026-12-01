import { z } from "zod";
import { mfaFactorsDocumentSchema } from "./mfaFactorsDocumentSchema.ts";
import { recoveryCodesMetaSchema } from "./recoveryCodesMetaSchema.ts";

/**
 * Response 200 of `verifyUserMfaFactor`.
 */
export const verifyUserMfaFactorResponse200Schema = z.intersection(
  mfaFactorsDocumentSchema,
  z.object({
    meta: recoveryCodesMetaSchema,
  }),
);
