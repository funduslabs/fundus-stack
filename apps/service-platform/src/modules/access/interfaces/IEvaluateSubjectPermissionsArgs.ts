import type { ISubjectEvaluationsCreate } from "./ISubjectEvaluationsCreate.ts";

/**
 * Permission checks of `POST /authz/subject-evaluations`.
 */
export interface IEvaluateSubjectPermissionsArgs {
  /** The checks of the request document. */
  readonly request: ISubjectEvaluationsCreate;
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
