import { err, type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { permittedSourceTenantOf } from "./permittedSourceTenantOf.ts";
import { incompatibleSourceError } from "../errors/incompatibleSourceError.ts";
import type { ICheckedSecretSource } from "../interfaces/ICheckedSecretSource.ts";
import type { IUpdateSecretSourceArgs } from "../interfaces/IUpdateSecretSourceArgs.ts";
import { updateSecretSourceRow } from "../repositories/updateSecretSourceRow.ts";
import { checkSource } from "./checkSource.ts";
import { lockCurrentSource } from "./lockCurrentSource.ts";
import { readSecretSource } from "./readSecretSource.ts";
import { sourceChangesOf } from "./sourceChangesOf.ts";
import { sourceEventDataOf } from "./sourceEventDataOf.ts";

/**
 * Changes a source, all but its slug, and emits
 * `platform.secret_source.updated`. A new URL is asked for its status first.
 *
 * @param context - The context of the request.
 * @param input - The id, `If-Match` and the changes.
 * @returns The source, with what it answered when the URL is new, or why it was not changed.
 */
export async function updateSecretSource(
  context: IRequestContext,
  input: IUpdateSecretSourceArgs,
): Promise<IResult<ICheckedSecretSource, IRequestError>> {
  const document = checkDocumentId({ documentId: input.documentId, resourceId: input.sourceId });
  if (!document.isOk) return document;
  const tenant = await permittedSourceTenantOf(context);
  if (!tenant.isOk) return tenant;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const read = await readSecretSource(context, input);
  if (!read.isOk) return read;
  const changes = sourceChangesOf(read.value, input.attributes);
  if (!changes.isOk) return changes;
  const { url } = changes.value;
  const state = url === undefined ? undefined : await checkSource(context, tenant.value, { url });
  if (state?.status === "incompatible") return err(incompatibleSourceError());
  const changed = Object.keys(changes.value);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<ICheckedSecretSource, IRequestError>> => {
      const current = await lockCurrentSource(transaction, input);
      if (!current.isOk) return current;
      if (changed.length === 0) return ok({ source: current.value });
      const source = await updateSecretSourceRow(transaction, {
        sourceId: input.sourceId,
        changes: changes.value,
      });
      if (!source.isOk) return source;
      await emitEvent(transaction, {
        type: "platform.secret_source.updated",
        actor: principalActorOf(context),
        data: { ...sourceEventDataOf(source.value), changed },
      });
      return ok({ source: source.value, ...(state === undefined ? {} : { state }) });
    },
  });
}
