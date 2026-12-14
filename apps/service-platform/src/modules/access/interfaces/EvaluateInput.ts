import type { EvaluationsCreate } from "./EvaluationsCreate.ts";

/**
 * Permission checks of `POST /authz/evaluations`.
 */
export interface EvaluateInput {
  /** The checks of the request document. */
  readonly request: EvaluationsCreate;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
