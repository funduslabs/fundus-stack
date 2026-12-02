import { FundusError } from "@funduslabs/core";
import type { AssociatedData } from "../interfaces/AssociatedData.ts";
import type { GrantAssociatedDataInput } from "./interfaces/GrantAssociatedDataInput.ts";

/**
 * The associated data of a token ciphertext: the product's connection row
 * plus tenant, principal, issuer, client and which token it is, so a
 * token decrypts only for its person, client and row, and an access
 * token cannot pass for a refresh token. A row entry naming one of these
 * keys with another value is a programming error.
 */
export function grantAssociatedDataOf(input: GrantAssociatedDataInput): AssociatedData {
  const bound: Record<string, string> = {
    tenantId: input.owner.tenantId,
    principalId: input.owner.principalId,
    issuer: input.issuer,
    clientId: input.clientId,
    use: input.use,
  };
  for (const [key, value] of Object.entries(input.associatedData)) {
    if (key in bound && bound[key] !== value) {
      throw new FundusError("internal", `associatedData.${key} differs from the grant's ${key}.`);
    }
  }
  return { ...input.associatedData, ...bound };
}
