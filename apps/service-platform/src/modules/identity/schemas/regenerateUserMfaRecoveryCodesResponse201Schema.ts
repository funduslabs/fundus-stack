import { z } from "zod";
import { recoveryCodeSetsDocumentSchema } from "./recoveryCodeSetsDocumentSchema.ts";
import { recoveryCodesMetaSchema } from "./recoveryCodesMetaSchema.ts";

/**
 * Response 201 of `regenerateUserMfaRecoveryCodes`.
 */
export const regenerateUserMfaRecoveryCodesResponse201Schema = z.intersection(
  recoveryCodeSetsDocumentSchema,
  z.object({
    meta: recoveryCodesMetaSchema,
  }),
);
