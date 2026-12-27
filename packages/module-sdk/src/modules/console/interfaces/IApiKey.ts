/** An API key of the tenant in the example console. */
export interface IApiKey {
  /** ID of the key. */
  readonly id: string;
  /** Name of the key. */
  readonly name: string;
  /** The visible start of the key. */
  readonly prefix: string;
  /** When the key was created. */
  readonly created: string;
  /** When the key was last used. */
  readonly lastUsed: string;
}
