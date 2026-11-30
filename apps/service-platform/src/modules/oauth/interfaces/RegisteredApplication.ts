import type { Application } from "./Application.ts";

/**
 * A new registration and its client secret, shown once (confidential clients only).
 */
export interface RegisteredApplication {
  /** The stored application. */
  readonly application: Application;
  /** The client secret; absent for public clients. */
  readonly secret?: string;
}
