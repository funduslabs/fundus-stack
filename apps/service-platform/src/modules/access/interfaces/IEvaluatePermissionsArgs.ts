import type { IEvaluationsCreate } from "./IEvaluationsCreate.ts";

/**
 * Permission checks of `POST /authz/evaluations`.
 */
export interface IEvaluatePermissionsArgs {
  /** The checks of the request document. */
  readonly request: IEvaluationsCreate;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
