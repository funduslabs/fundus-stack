/** Where a `subject` belongs: tenant, pseudonym and key version of its row. */
export interface ISubjectRow {
  readonly tenantId: string;
  readonly pseudonym: string;
  readonly keyVersion: number;
}
