import type { TokenExchange } from "../interfaces/TokenExchange.ts";

/**
 * A refused code exchange or refresh, thrown as an OAuth error after the
 * transaction: `invalid_grant` unless another error is named.
 */
export function refusedExchange(description: string, error = "invalid_grant"): TokenExchange {
  return { kind: "refused", error, description };
}
