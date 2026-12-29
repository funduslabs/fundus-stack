/** The arguments of `createUsageStore`. */
export interface ICreateUsageStoreArgs {
  /** The version of the platform, which every event carries. */
  readonly version: string;
  /** Gets every error of a receiver; `reportError` of the page by default. */
  readonly onError?: ((error: unknown) => void) | undefined;
}
