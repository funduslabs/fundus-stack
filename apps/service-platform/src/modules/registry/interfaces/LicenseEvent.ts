/**
 * An event a license change emits, with its data.
 */
export interface LicenseEvent {
  /** `license.<past tense>`. */
  readonly type: string;
  /** Ids and the changed values. */
  readonly data: Readonly<Record<string, unknown>>;
}
