import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "./IApiError.ts";
import type { IJsonApiAnswer } from "./IJsonApiAnswer.ts";

/** What `readResourcePage` sends and how it reads the answer. */
export interface IReadResourcePageArgs<TItem> {
  /** Sends the request. */
  readonly request: () => Promise<IJsonApiAnswer>;
  /** The operation, for the error of a malformed answer. */
  readonly operation: string;
  /** Reads one item of `data`. */
  readonly toItem: (value: unknown) => IResult<TItem, IApiError>;
}
