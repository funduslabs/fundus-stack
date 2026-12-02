import type { FakeLicense } from "./FakeLicense.ts";

/**
 * What the fake platform keeps of an organisation.
 */
export interface FakeTenant {
  /** The tenant id. */
  readonly id: string;
  /** Its license of the product, if it ever had one. */
  license?: FakeLicense;
}
