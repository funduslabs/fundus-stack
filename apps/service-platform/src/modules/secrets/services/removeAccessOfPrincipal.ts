import type { IRemoveAccessOfPrincipalArgs } from "../../../interfaces/IRemoveAccessOfPrincipalArgs.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { clearSecretEditor } from "../repositories/clearSecretEditor.ts";
import { deleteGrantRowsOfSubject } from "../repositories/deleteGrantRowsOfSubject.ts";
import { listBindingsOfConsumer } from "../repositories/listBindingsOfConsumer.ts";
import { removeGrant } from "./removeGrant.ts";
import { removeSecretBinding } from "./removeSecretBinding.ts";

/**
 * Ends every right a principal has on folders of the secret store and, for
 * a service account, every binding of a secret to it, so nothing keeps a
 * secret from being deleted for a service that is gone. No secret says
 * any more that the principal changed it last.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The principal and who ended its access.
 */
export async function removeAccessOfPrincipal(
  transaction: ITenantTransaction,
  input: IRemoveAccessOfPrincipalArgs,
): Promise<void> {
  const { subjectType, subjectId, actor } = input;
  for (const grant of await deleteGrantRowsOfSubject(transaction, { subjectType, subjectId })) {
    await removeGrant(transaction, grant, actor);
  }
  await clearSecretEditor(transaction, { subjectType, subjectId });
  if (subjectType !== "service_account") return;
  for (const binding of await listBindingsOfConsumer(transaction, subjectId)) {
    await removeSecretBinding(transaction, binding, actor);
  }
}
