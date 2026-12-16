import type { FakeCaller } from "./FakeCaller.ts";
import type { FakeRequest } from "./FakeRequest.ts";

/**
 * Input of `answerAuthorizedResources`.
 */
export interface ResourcesAnswerInput extends FakeRequest {
  /** Who asks. */
  readonly caller: FakeCaller;
  /** The resource type of the list; `subject-resources` takes `filter[subject]`. */
  readonly type: "resources" | "subject-resources";
}
