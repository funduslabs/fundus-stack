import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "./IApiError.ts";
import type { IJsonApiAnswer } from "./IJsonApiAnswer.ts";

/** What `readDocument` sends and how it reads the answer. */
export interface IReadDocumentArgs<TItem> {
  /** Sends the request. */
  readonly request: () => Promise<IJsonApiAnswer>;
  /** The operation, for the error of a malformed answer. */
  readonly operation: string;
  /** Reads `data`. */
  readonly toItem: (value: unknown) => IResult<TItem, IApiError>;
}
