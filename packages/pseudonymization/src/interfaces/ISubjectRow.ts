/** Where a `subject` belongs: tenant, pseudonym and key version of its row. */
export interface ISubjectRow {
  /** The tenant of the row. */
  readonly tenantId: string;
  /** The pseudonym of the row. */
  readonly pseudonym: string;
  /** The key version the row is encrypted with. */
  readonly keyVersion: number;
}
