/** The active key versions of a tenant. */
export interface IKeyVersions {
  /** The version that encrypts and indexes new rows. */
  readonly current: number;
  /** The version being rotated away from, while a rotation runs. */
  readonly previous?: number;
}
