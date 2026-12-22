/** A value read from a source. */
export interface ICachedSourceValue {
  /** The value. */
  readonly value: string;
  /** When it was read, in milliseconds since the epoch. */
  readonly readAt: number;
}
