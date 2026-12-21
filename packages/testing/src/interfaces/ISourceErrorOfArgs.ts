import type { IErrorSource } from "./IErrorSource.ts";

/** The error the fake secret source answers with. */
export interface ISourceErrorOfArgs {
  /** The HTTP status. */
  readonly status: number;
  /** The error code of the contract. */
  readonly code: string;
  /** What went wrong. */
  readonly detail: string;
  /** The pointer or parameter of invalid input, if any. */
  readonly source?: IErrorSource;
}
