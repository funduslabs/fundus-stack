import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IBoundSecret } from "./IBoundSecret.ts";
import type { ISecretQuestion } from "./ISecretQuestion.ts";

/** A secret in the cache of `createSecretClient`, resolved or still asked for. */
export interface ICachedSecret {
  /** What the service asked for. */
  readonly question: ISecretQuestion;
  /** The request that runs for it, shared by everyone who asks meanwhile. */
  readonly pending?: Promise<IResult<IBoundSecret, IApiError>>;
  /** The secret, once resolved. */
  readonly secret?: IBoundSecret;
  /** Epoch milliseconds until which `secret` is used without asking again. */
  readonly freshUntil: number;
  /** Epoch milliseconds until which `secret` is used during an outage. */
  readonly staleUntil: number;
}
