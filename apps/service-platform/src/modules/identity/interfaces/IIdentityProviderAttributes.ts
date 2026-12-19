import type { z } from "zod";
import type { identityProvidersCreateDocumentSchema } from "../schemas/identityProvidersCreateDocumentSchema.ts";

/**
 * The attributes of `POST /identity-providers`.
 */
export type IIdentityProviderAttributes =
  z.infer<typeof identityProvidersCreateDocumentSchema> extends {
    readonly data: { readonly attributes: infer TAttributes };
  }
    ? TAttributes
    : never;
