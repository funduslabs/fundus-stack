/** How the host shares one singleton: strictly, in the version it is built with. */
export interface SharedEntry {
  singleton: true;
  strictVersion: true;
  version: string;
  requiredVersion: string;
}
