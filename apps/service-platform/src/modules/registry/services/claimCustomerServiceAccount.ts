import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";
import { customerServiceAccountTakenError } from "./customerServiceAccountTakenError.ts";

/**
 * Checks that a service account a customer service is to have belongs to no
 * other customer service of the transaction's tenant (else `409`
 * `conflict`); no account (`null` or `undefined`) is always free. The caller
 * holds `lockCustomerServiceAccounts`.
 *
 * @param transaction - The transaction of the tenant.
 * @param serviceAccountId - The service account, if any.
 * @returns Nothing, or the `409`.
 */
export async function claimCustomerServiceAccount(
  transaction: ITenantTransaction,
  serviceAccountId: string | null | undefined,
): Promise<IResult<void, IRequestError>> {
  if (serviceAccountId === null || serviceAccountId === undefined) return ok(undefined);
  const owner = await findCustomerServiceOfAccount(transaction, { serviceAccountId });
  return owner === undefined ? ok(undefined) : err(customerServiceAccountTakenError());
}
