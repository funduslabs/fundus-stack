import { FundusError } from "@fundusstack/core";
import type { GrantInput } from "./interfaces/GrantInput.ts";

/**
 * Refuses a grant passed with a target or client other than the ones it
 * was issued by and to: a programming error in the product.
 */
export function assertGrantOf(input: GrantInput): void {
  if (input.grant.issuer !== input.target.issuer || input.grant.clientId !== input.client.clientId) {
    throw new FundusError("internal", "The grant belongs to another target or client.");
  }
}
