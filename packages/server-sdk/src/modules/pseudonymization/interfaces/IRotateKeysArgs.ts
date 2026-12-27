import type { ITenantWork } from "./ITenantWork.ts";

/** One step of the rotation job. */
export interface IRotateKeysArgs extends ITenantWork {
  /** Rows re-encrypted per step; default 100. */
  readonly batchSize?: number;
}
