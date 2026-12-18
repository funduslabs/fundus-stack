import { z } from "zod";
import { secretMetaSchema } from "../../../schemas/secretMetaSchema.ts";
import { signInsDocumentSchema } from "./signInsDocumentSchema.ts";

/**
 * Response 200 of `enrollMfaSignIn`.
 */
export const enrollMfaSignInResponse200Schema = z.intersection(
  signInsDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
