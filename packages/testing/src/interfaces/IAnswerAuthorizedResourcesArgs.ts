import type { IFakeCaller } from "./IFakeCaller.ts";
import type { IFakeRequest } from "./IFakeRequest.ts";

/**
 * Input of `answerAuthorizedResources`.
 */
export interface IAnswerAuthorizedResourcesArgs extends IFakeRequest {
  /** Who asks. */
  readonly caller: IFakeCaller;
  /** The resource type of the list; `subject-resources` takes `filter[subject]`. */
  readonly type: "resources" | "subject-resources";
}
