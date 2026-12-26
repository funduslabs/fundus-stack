/** What one step of the rotation job did. */
export interface IKeyRotationProgress {
  /** Rows re-encrypted under the current version in this step. */
  readonly rotated: number;
  /** `true`: no rotation runs (any more); the previous version encrypts nothing. */
  readonly isDone: boolean;
}
