import type { ITenantProductsUpdateDocument } from "./ITenantProductsUpdateDocument.ts";

/** The attributes of the update document of a tenant's product. */
export type ITenantProductAttributes = ITenantProductsUpdateDocument extends {
  readonly data: { readonly attributes: infer TAttributes };
}
  ? TAttributes
  : never;
