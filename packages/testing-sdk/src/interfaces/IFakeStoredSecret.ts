/** A secret the fake secret source holds. */
export interface IFakeStoredSecret {
  /** The value. */
  readonly value: string;
  /** The opaque version, counting the values set. */
  readonly version: string;
  /** When the value was set. */
  readonly updatedAt: Date;
}
