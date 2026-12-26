/** The quoted, schema-qualified names of every table. */
export interface ITableNames {
  /** The table that maps a user to its pseudonym. */
  readonly mapping: string;
  /** The table of the key versions that are active per tenant. */
  readonly key: string;
  /** The table that records the used re-identification approvals. */
  readonly reidentification: string;
  /** The erasure journal table. */
  readonly erasure: string;
  /** The table of the encrypted tenant keys. */
  readonly tenantKey: string;
  /** `<schema>.<prefix>`, unquoted: separates the subject locks of two mappings in one database. */
  readonly lockScope: string;
}
