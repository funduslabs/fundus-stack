import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";

/** An object that was saved with its secrets bound. */
export interface ISavedSecretObject<TValue> {
  /** What `save` returned. */
  readonly value: TValue;
  /**
   * Whether the bindings match the saved object. A failure does not undo the
   * save: mostly a secret the object no longer references is still bound.
   * Log it and call `settle` again.
   */
  readonly settled: IResult<void, IApiError>;
}
