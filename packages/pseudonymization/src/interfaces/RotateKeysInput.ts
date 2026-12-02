import type { TenantWorkInput } from "./TenantWorkInput.ts";

/** One step of the rotation job. */
export interface RotateKeysInput extends TenantWorkInput {
  /** Rows re-encrypted per step; default 100. */
  readonly batchSize?: number;
}
