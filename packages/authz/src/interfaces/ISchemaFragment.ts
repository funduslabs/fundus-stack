/**
 * A product's part of the SpiceDB schema.
 */
export interface ISchemaFragment {
  /** The product's namespace, e.g. `mcp_gateway`. */
  readonly namespace: string;
  /** Its definitions, each named `<namespace>/…`; may be empty. */
  readonly fragment: string;
}
