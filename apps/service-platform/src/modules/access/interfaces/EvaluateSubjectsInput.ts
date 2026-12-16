import type { SubjectEvaluationsCreate } from "./SubjectEvaluationsCreate.ts";

/**
 * Permission checks of `POST /authz/subject-evaluations`.
 */
export interface EvaluateSubjectsInput {
  /** The checks of the request document. */
  readonly request: SubjectEvaluationsCreate;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
