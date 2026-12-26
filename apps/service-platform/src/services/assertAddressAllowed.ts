import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IEmail } from "../interfaces/IEmail.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { shareTenant } from "../repositories/shareTenant.ts";
import { isExampleAddress } from "./isExampleAddress.ts";

/**
 * Refuses (`422`) a real address for a new user or invitation of a demo that
 * is not handed over yet: until then only invented people are in it, because
 * a service acts in their name. Read in the transaction that adds the user
 * or invitation, whoever asks for it, an operator too.
 *
 * @param transaction - The transaction of the tenant that adds the address.
 * @param input - The address.
 * @returns Nothing, or the `422`.
 */
export async function assertAddressAllowed(
  transaction: ITenantTransaction,
  input: IEmail,
): Promise<IResult<void, IRequestError>> {
  const tenant = await shareTenant(transaction);
  if (tenant === undefined || tenant.phase === "handed_over" || isExampleAddress(input.email)) {
    return ok(undefined);
  }
  return err({
    code: "validation_failed",
    detail: "Until the demo is handed over, only addresses at a domain reserved for examples are allowed.",
    source: { pointer: "/data/attributes/email" },
  });
}
