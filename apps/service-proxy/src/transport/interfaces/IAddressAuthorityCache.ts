import type { IAddressAuthorityAnswer } from "./IAddressAuthorityAnswer.ts";
import type { IAddressAuthorityQuestion } from "./IAddressAuthorityQuestion.ts";

/** The cache of the platform's answers about certificate authorities of addresses. */
export interface IAddressAuthorityCache {
  /** The cached answer; `undefined` without one, after a change in the tenant and while Valkey does not answer. */
  readonly read: (question: IAddressAuthorityQuestion) => Promise<IAddressAuthorityAnswer | undefined>;
  /** Keeps an answer that was asked for at `askedAt` (milliseconds since the epoch). */
  readonly write: (
    question: IAddressAuthorityQuestion,
    entry: { readonly answer: IAddressAuthorityAnswer; readonly askedAt: number },
  ) => Promise<void>;
  /** Closes the connection. */
  readonly close: () => void;
}
