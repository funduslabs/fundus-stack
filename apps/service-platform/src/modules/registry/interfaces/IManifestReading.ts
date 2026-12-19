import type { IProductManifest } from "../../../interfaces/IProductManifest.ts";
import type { IProductStatus } from "../../../interfaces/IProductStatus.ts";

/**
 * What reading one product's manifest gave.
 */
export interface IManifestReading {
  /** `available`, `incompatible` or `unreachable`. */
  readonly status: IProductStatus;
  /** The manifest, when one fits. */
  readonly manifest?: IProductManifest;
  /** Why it could not be read or does not fit, for the log and the administrators. */
  readonly reason?: string;
  /** The error of a fetch that failed, for the log. */
  readonly error?: unknown;
}
