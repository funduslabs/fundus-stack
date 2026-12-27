import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { CONSUMER_LIMIT } from "../constants/CONSUMER_LIMIT.ts";
import type { ISecretBindingFilters } from "../interfaces/ISecretBindingFilters.ts";
import { listSecretBindingRows } from "../repositories/listSecretBindingRows.ts";
import { bindingEventDataOf } from "./bindingEventDataOf.ts";

/**
 * Refuses to delete what a service still uses, and says which service uses
 * it for what.
 *
 * @param transaction - The transaction of the deletion.
 * @param input - The secret, or the path of the folder.
 * @returns Nothing, or `409` `secret_in_use` with the consumers in `meta`.
 */
export async function assertUnbound(
  transaction: ITenantTransaction,
  input: ISecretBindingFilters,
): Promise<IResult<void, IRequestError>> {
  const bindings = await listSecretBindingRows(transaction, {
    ...input,
    sort: [{ field: "createdAt", direction: "ascending" }],
    limit: CONSUMER_LIMIT + 1,
  });
  if (bindings.length === 0) return ok(undefined);
  return err({
    code: "secret_in_use",
    detail: "Services still use this. Remove their bindings first.",
    meta: {
      consumers: bindings.slice(0, CONSUMER_LIMIT).map((binding) => bindingEventDataOf(binding)),
      hasMoreConsumers: bindings.length > CONSUMER_LIMIT,
    },
  });
}
