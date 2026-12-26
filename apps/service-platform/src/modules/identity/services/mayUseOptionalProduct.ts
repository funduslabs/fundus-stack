import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IMayUseOptionalProductArgs } from "../interfaces/IMayUseOptionalProductArgs.ts";
import { mayUseProduct } from "./mayUseProduct.ts";

/**
 * Whether a user may use the product of an authorization; one for sign-in
 * only always may.
 *
 * @param context - The request.
 * @param input - The user and the product, if any.
 * @returns Whether the user may use it, or why the check failed.
 */
export async function mayUseOptionalProduct(
  context: IRequestContext,
  input: IMayUseOptionalProductArgs,
): Promise<IResult<boolean, IRequestError>> {
  const { principal, product } = input;
  return product === null ? ok(true) : mayUseProduct(context, { principal, product });
}
