import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IAssociatedData } from "../../secrets/interfaces/IAssociatedData.ts";
import type { IGrantAssociatedDataOfArgs } from "../interfaces/IGrantAssociatedDataOfArgs.ts";

/**
 * The associated data of a token ciphertext: the product's connection row
 * plus tenant, principal, issuer, client and which token it is, so a
 * token decrypts only for its person, client and row, and an access
 * token cannot pass for a refresh token. A row without `record` and `id`,
 * or one naming a bound key with another value, is a programming error.
 *
 * @param input - The connection row, the owner, the target and client, and which token the data is for.
 * @returns The associated data to encrypt or decrypt the token with, or `internal` for a bad row.
 */
export function grantAssociatedDataOf(
  input: IGrantAssociatedDataOfArgs,
): IResult<IAssociatedData, IError<"internal">> {
  const row = input.associatedData;
  if (!row["record"] || !row["id"]) {
    return err({ code: "internal", detail: "associatedData needs the connection row's record and id." });
  }
  const bound: Record<string, string> = {
    tenantId: input.owner.tenantId,
    principalId: input.owner.principalId,
    issuer: input.issuer,
    clientId: input.clientId,
    use: input.use,
  };
  const differing = Object.entries(row).find(([key, value]) => key in bound && bound[key] !== value);
  if (differing !== undefined) {
    return err({
      code: "internal",
      detail: `associatedData.${differing[0]} differs from the grant's ${differing[0]}.`,
    });
  }
  return ok({ ...row, ...bound });
}
