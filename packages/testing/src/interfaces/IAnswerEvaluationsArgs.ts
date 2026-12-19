import type { IFakeCaller } from "./IFakeCaller.ts";
import type { IFakeRequest } from "./IFakeRequest.ts";

/**
 * Input of `answerEvaluations`.
 */
export interface IAnswerEvaluationsArgs extends IFakeRequest {
  /** Who asks. */
  readonly caller: IFakeCaller;
  /** The resource type of the document; `subject-evaluations` may name subjects. */
  readonly type: "evaluations" | "subject-evaluations";
}
