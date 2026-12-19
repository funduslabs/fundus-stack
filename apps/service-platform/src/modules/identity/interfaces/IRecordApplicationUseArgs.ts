/**
 * The moment an application was used, to record as `lastUsedAt`.
 */
export interface IRecordApplicationUseArgs {
  /** Id of the application. */
  readonly applicationId: string;
  /** When. */
  readonly at: Date;
}
