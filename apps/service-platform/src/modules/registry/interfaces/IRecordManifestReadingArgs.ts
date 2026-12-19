import type { IClaimedManifest } from "./IClaimedManifest.ts";
import type { IManifestReading } from "./IManifestReading.ts";

/** What reading the manifest of a claimed customer service gave, to record. */
export interface IRecordManifestReadingArgs {
  /** The claimed customer service. */
  readonly claimed: IClaimedManifest;
  /** The reading of its manifest, checked against the service. */
  readonly reading: IManifestReading;
}
