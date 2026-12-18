import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { IGrantCall } from "../interfaces/IGrantCall.ts";

/**
 * Refuses a grant passed with a target or client other than the ones it
 * was issued by and to: a programming error in the product.
 */
export function assertGrantOf(input: IGrantCall): IResult<void, IError<"internal">> {
  if (input.grant.issuer === input.target.issuer && input.grant.clientId === input.client.clientId) {
    return ok(undefined);
  }
  return err({ code: "internal", detail: "The grant belongs to another target or client." });
}
