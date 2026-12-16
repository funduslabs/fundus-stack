/** A product whose permissions are looked for; its permission ids start with the slug and a dot. */
export interface ProductPrefixInput {
  /** Slug of the product. */
  readonly product: string;
}
