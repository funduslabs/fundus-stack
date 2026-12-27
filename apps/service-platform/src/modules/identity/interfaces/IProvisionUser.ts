import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProvisionUserArgs } from "../../../interfaces/IProvisionUserArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * Directory's `provisionUser`, which the route passes in: creates the user
 * of a first single sign-on in the caller's transaction.
 */
export interface IProvisionUser {
  /** The new user, `undefined` when the address is taken, or why it failed. */
  (context: IRequestContext, input: IProvisionUserArgs): Promise<IResult<IUser | undefined, IRequestError>>;
}
