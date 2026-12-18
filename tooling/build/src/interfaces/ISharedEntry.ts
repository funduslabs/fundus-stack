/** How the host shares one singleton: strictly, in the version it is built with. */
export interface ISharedEntry {
  readonly singleton: true; // oxlint-disable-line fundus/names -- a Module Federation option (§ 7.6 (3))
  readonly strictVersion: true; // oxlint-disable-line fundus/names -- a Module Federation option (§ 7.6 (3))
  readonly version: string;
  readonly requiredVersion: string;
}
