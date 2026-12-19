/** How many due manifests the manifest worker claims in one round. */
export interface IClaimDueManifestsArgs {
  /** The most customer services to claim. */
  readonly limit: number;
}
