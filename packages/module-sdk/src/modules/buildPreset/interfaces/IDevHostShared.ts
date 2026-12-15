/** How the development host provides one import path of a singleton to the module. */
export interface IDevHostShared {
  /** One instance for the host and the module. */
  readonly singleton: true;
  /** The runtime refuses a version outside `requiredVersion`. */
  readonly strictVersion: true;
  /** The installed version, which the host provides. */
  readonly version: string;
  /** The installed version. */
  readonly requiredVersion: string;
}
