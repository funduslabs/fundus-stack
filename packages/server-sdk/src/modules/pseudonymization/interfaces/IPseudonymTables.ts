/**
 * Where the tables of the pseudonymization live: `<schema>.<prefix>_mapping`,
 * `<prefix>_key`, `<prefix>_tenant_key`, `<prefix>_reidentification` and the
 * erasure journal `<prefix>_erasure`. Both are lowercase letters, digits and `_`.
 */
export interface IPseudonymTables {
  /** The product's PostgreSQL schema, e.g. `mcp_gateway`. */
  readonly schema: string;
  /** Prefix of the table names, the owning module (`audit_pseudonym`); default `pseudonym`. */
  readonly prefix?: string;
}
