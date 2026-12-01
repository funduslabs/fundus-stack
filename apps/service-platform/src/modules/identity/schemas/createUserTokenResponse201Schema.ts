import { z } from "zod";
import { personalAccessTokensDocumentSchema } from "./personalAccessTokensDocumentSchema.ts";
import { secretMetaSchema } from "../../../shared/schemas/secretMetaSchema.ts";

/**
 * Response 201 of `createUserToken`.
 */
export const createUserTokenResponse201Schema = z.intersection(
  personalAccessTokensDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
