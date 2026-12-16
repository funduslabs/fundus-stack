import type { FakeCaller } from "./FakeCaller.ts";
import type { FakeRequest } from "./FakeRequest.ts";

/**
 * Input of `answerEvaluations`.
 */
export interface EvaluationsAnswerInput extends FakeRequest {
  /** Who asks. */
  readonly caller: FakeCaller;
  /** The resource type of the document; `subject-evaluations` may name subjects. */
  readonly type: "evaluations" | "subject-evaluations";
}
