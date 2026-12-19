import type { IApplication } from "./IApplication.ts";
import type { IClientRequest } from "./IClientRequest.ts";

/**
 * An application's assertion to verify.
 */
export interface IVerifyAssertionArgs {
  /** The application the assertion names. */
  readonly application: IApplication;
  /** The signed assertion. */
  readonly assertion: string;
  /** The called endpoint. */
  readonly endpoint: IClientRequest["endpoint"];
}
