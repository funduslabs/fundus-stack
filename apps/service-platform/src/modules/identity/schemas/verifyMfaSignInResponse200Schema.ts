import { z } from "zod";
import { recoveryCodesMetaSchema } from "./recoveryCodesMetaSchema.ts";
import { signInsDocumentSchema } from "./signInsDocumentSchema.ts";

/**
 * Response 200 of `verifyMfaSignIn`.
 */
export const verifyMfaSignInResponse200Schema = z.intersection(
  signInsDocumentSchema,
  z.object({
    meta: recoveryCodesMetaSchema.optional(),
  }),
);
