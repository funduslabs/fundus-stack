/** How a module shares one import path of a singleton: only from the host, never a copy of its own. */
export interface ISharedSingleton {
  /** No fallback copy in the module. */
  readonly import: false;
  /** One instance for the host and every module. */
  readonly singleton: true;
  /** The runtime refuses a host whose version is outside `requiredVersion`. */
  readonly strictVersion: true;
  /** `^` the version the module is built against. */
  readonly requiredVersion: string;
}
