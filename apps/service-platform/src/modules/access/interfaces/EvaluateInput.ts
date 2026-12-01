import type { EvaluationRequest } from "../../../generated/interfaces/EvaluationRequest.ts";

/**
 * Permission checks of `POST /authz/evaluations`.
 */
export interface EvaluateInput {
  /** The validated request body. */
  readonly request: EvaluationRequest;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
