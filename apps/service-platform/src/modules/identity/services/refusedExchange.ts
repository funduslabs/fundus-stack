import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import type { ITokenExchange } from "../interfaces/ITokenExchange.ts";

/**
 * A refused code exchange or refresh, thrown as an OAuth error after the
 * transaction: `invalid_grant` unless another error is named.
 *
 * @param description - Why the exchange is refused, sent as `error_description`.
 * @param error - The OAuth error code, `invalid_grant` by default.
 * @returns The refused exchange.
 */
export function refusedExchange(description: string, error: IErrorCode = "invalid_grant"): ITokenExchange {
  return { kind: "refused", error, description };
}
