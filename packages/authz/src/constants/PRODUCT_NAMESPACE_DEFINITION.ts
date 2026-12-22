/** The definition of the namespace of a product's definitions. */
export const PRODUCT_NAMESPACE_DEFINITION = `/** The namespace of a product's definitions (\`<namespace>/…\`); writer is the service account that writes them. */
definition product_namespace {
  relation writer: service_account

  /** Write, read and delete the relationships of the definitions of the namespace. */
  permission write = writer
}`;
