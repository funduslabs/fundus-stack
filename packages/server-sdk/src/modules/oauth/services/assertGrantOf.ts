import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IGrantCall } from "../interfaces/IGrantCall.ts";

/**
 * Refuses a grant passed with a target or client other than the ones it
 * was issued by and to: a programming error in the product.
 *
 * @param input - The grant with the target and client it is used with.
 * @returns Nothing, or `internal` when the grant belongs to another target or client.
 */
export function assertGrantOf(input: IGrantCall): IResult<void, IError<"internal">> {
  if (input.grant.issuer === input.target.issuer && input.grant.clientId === input.client.clientId) {
    return ok(undefined);
  }
  return err({ code: "internal", detail: "The grant belongs to another target or client." });
}
