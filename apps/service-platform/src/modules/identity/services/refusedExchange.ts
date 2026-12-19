import type { IErrorCode } from "@fundusstack/core";
import type { ITokenExchange } from "../interfaces/ITokenExchange.ts";

/**
 * A refused code exchange or refresh, thrown as an OAuth error after the
 * transaction: `invalid_grant` unless another error is named.
 */
export function refusedExchange(description: string, error: IErrorCode = "invalid_grant"): ITokenExchange {
  return { kind: "refused", error, description };
}
