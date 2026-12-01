import { z } from "zod";
import { secretMetaSchema } from "../../../shared/schemas/secretMetaSchema.ts";
import { signInsDocumentSchema } from "./signInsDocumentSchema.ts";

/**
 * Response 200 of `enrollSignInMfa`.
 */
export const enrollSignInMfaResponse200Schema = z.intersection(
  signInsDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
