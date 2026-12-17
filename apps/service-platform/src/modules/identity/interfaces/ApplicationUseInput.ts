/**
 * The moment an application was used, to record as `lastUsedAt`.
 */
export interface ApplicationUseInput {
  /** Id of the application. */
  readonly applicationId: string;
  /** When. */
  readonly at: Date;
}
