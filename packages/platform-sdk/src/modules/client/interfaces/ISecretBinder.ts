import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ISavedSecretObject } from "./ISavedSecretObject.ts";
import type { ISaveSecretObjectArgs } from "./ISaveSecretObjectArgs.ts";
import type { ISecretObject } from "./ISecretObject.ts";
import type { ISettleAllSecretObjectsArgs } from "./ISettleAllSecretObjectsArgs.ts";

/** Keeps the bindings of a service in step with the `secret://…` references of its objects. */
export interface ISecretBinder {
  /**
   * Binds the secrets an object references, saves it and ends the bindings
   * it no longer needs. When a secret cannot be bound, nothing is saved; when
   * the save fails, the new bindings are ended again.
   */
  readonly save: <TValue, TError>(
    input: ISaveSecretObjectArgs<TValue, TError>,
  ) => Promise<IResult<ISavedSecretObject<TValue>, TError | IApiError>>;
  /**
   * Ends the bindings of an object that it does not reference: after the
   * object was deleted, and again after a failure. Safe to repeat.
   */
  readonly settle: (input: ISecretObject) => Promise<IResult<void, IApiError>>;
  /**
   * `settle` for every object of the tenant that has a binding, for a job
   * that runs now and then: it ends what a crash between binding and saving
   * left behind. It goes on after a failure and returns the first one.
   */
  readonly settleAll: (input: ISettleAllSecretObjectsArgs) => Promise<IResult<void, IApiError>>;
}
