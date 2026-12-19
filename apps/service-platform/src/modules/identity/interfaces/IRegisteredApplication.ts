import type { IApplication } from "./IApplication.ts";

/**
 * A new registration and its client secret, shown once (confidential clients only).
 */
export interface IRegisteredApplication {
  /** The stored application. */
  readonly application: IApplication;
  /** The client secret; absent for public clients. */
  readonly secret?: string;
}
