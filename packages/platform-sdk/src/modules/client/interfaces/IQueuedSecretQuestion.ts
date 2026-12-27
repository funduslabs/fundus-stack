import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IBoundSecret } from "./IBoundSecret.ts";
import type { ISecretQuestion } from "./ISecretQuestion.ts";

/** A question that waits for the next request of its tenant. */
export interface IQueuedSecretQuestion {
  /** What the service asks for. */
  readonly question: ISecretQuestion;
  /** Hands the answer to whoever waits. */
  readonly answer: (result: IResult<IBoundSecret, IApiError>) => void;
}
