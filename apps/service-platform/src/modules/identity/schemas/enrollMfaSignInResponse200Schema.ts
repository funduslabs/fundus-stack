import { z } from "zod";
import { credentialMetaSchema } from "../../../schemas/credentialMetaSchema.ts";
import { signInsDocumentSchema } from "./signInsDocumentSchema.ts";

/**
 * Response 200 of `enrollMfaSignIn`.
 */
export const enrollMfaSignInResponse200Schema = z.intersection(
  signInsDocumentSchema,
  z.object({
    meta: credentialMetaSchema,
  }),
);
