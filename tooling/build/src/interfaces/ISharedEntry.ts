/** How the host shares one singleton: strictly, in the version it is built with. */
export interface ISharedEntry {
  /** Always `true`: the host provides one instance for every module. */
  readonly singleton: true; // oxlint-disable-line fundus/names -- a Module Federation option (§ 7.6 (3))
  /** Always `true`: a module whose required version differs fails instead of loading a second copy. */
  readonly strictVersion: true; // oxlint-disable-line fundus/names -- a Module Federation option (§ 7.6 (3))
  /** The version the host provides, as installed. */
  readonly version: string;
  /** The version a module must request; equal to `version`. */
  readonly requiredVersion: string;
}
