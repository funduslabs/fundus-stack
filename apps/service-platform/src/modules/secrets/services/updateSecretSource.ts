import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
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
  const available = await assertFeatureBeforeCall(context, tenant.value.id, "connect_secret_sources");
  if (!available.isOk) return available;
  const read = await readSecretSource(context, input);
  if (!read.isOk) return read;
  const changes = sourceChangesOf(read.value, input.attributes);
  if (!changes.isOk) return changes;
  const state = await stateOfNewUrl(context, tenant.value, changes.value.url);
  if (state?.status === "incompatible") return err(incompatibleSourceError());
  const changed = Object.keys(changes.value);
  return runFeatureTransaction(context, {
    tenantId: tenant.value.id,
    feature: "connect_secret_sources",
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

/** What the source answers at its new URL; nothing when it keeps the old one, which is not asked. */
async function stateOfNewUrl(
  context: IRequestContext,
  tenant: ITenant,
  url: string | undefined,
): Promise<ICheckedSecretSource["state"]> {
  return url === undefined ? undefined : checkSource(context, tenant, { url });
}
