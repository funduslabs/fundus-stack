/**
 * An authorization code that was exchanged.
 */
export interface CodeConsumptionInput {
  /** Id of the code. */
  readonly codeId: string;
  /** When. */
  readonly at: Date;
}
