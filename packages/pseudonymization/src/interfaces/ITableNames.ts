/** The quoted, schema-qualified names of every table. */
export interface ITableNames {
  readonly mapping: string;
  readonly key: string;
  readonly reidentification: string;
  readonly erasure: string;
  readonly tenantKey: string;
  /** `<schema>.<prefix>`, unquoted: separates the subject locks of two mappings in one database. */
  readonly lockScope: string;
}
