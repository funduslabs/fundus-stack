import { createUuidV7, err, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { unknownReferenceError } from "../errors/unknownReferenceError.ts";
import type { ICreateSecretBindingArgs } from "../interfaces/ICreateSecretBindingArgs.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import { lockSecret } from "../repositories/lockSecret.ts";
import { assertConsumerFits } from "./assertConsumerFits.ts";
import { bindingConsumerOf } from "./bindingConsumerOf.ts";
import { readUsableSecret } from "./readUsableSecret.ts";
import { storeSecretBinding } from "./storeSecretBinding.ts";

/**
 * Binds a secret to a service, which can resolve it from then on. Needs
 * `use` on the secret: of the user a service acts for, of the service
 * itself, or of the person who binds it.
 *
 * @param context - The context of the request.
 * @param input - The reference, the service and what it is for.
 * @returns The binding, or why it was not created.
 */
export async function createSecretBinding(
  context: IRequestContext,
  input: ICreateSecretBindingArgs,
): Promise<IResult<ISecretBinding, IRequestError>> {
  const secret = await readUsableSecret(context, input.reference);
  if (!secret.isOk) return secret;
  const consumer = bindingConsumerOf(context, input.consumer);
  if (!consumer.isOk) return consumer;
  const { tenantId, folderId, id: secretId } = secret.value;
  const binding = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<ISecretBinding, IRequestError>> => {
      const fits = await assertConsumerFits(transaction, consumer.value, input);
      if (!fits.isOk) return fits;
      // The lock keeps the secret from being deleted until the binding protects it.
      if ((await lockSecret(transaction, { secretId })) === undefined) return err(unknownReferenceError());
      return storeSecretBinding(context, transaction, {
        id: createUuidV7(),
        folderId,
        secretId,
        consumer: consumer.value,
        object: input.object ?? "",
        declaredName: input.declaredName ?? "",
      });
    },
  });
  if (binding.isOk) await applyQueuedRelationships(context, { tenantId });
  return binding;
}
