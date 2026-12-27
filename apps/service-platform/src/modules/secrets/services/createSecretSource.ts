import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { incompatibleSourceError } from "../errors/incompatibleSourceError.ts";
import type { ICheckedSecretSource } from "../interfaces/ICheckedSecretSource.ts";
import type { ICreateSecretSourceArgs } from "../interfaces/ICreateSecretSourceArgs.ts";
import { insertSecretSource } from "../repositories/insertSecretSource.ts";
import { checkSource } from "./checkSource.ts";
import { permittedSourceTenantOf } from "./permittedSourceTenantOf.ts";
import { sourceEventDataOf } from "./sourceEventDataOf.ts";
import { sourceUrlOf } from "./sourceUrlOf.ts";

/**
 * Registers a source after asking it for its status, and emits
 * `platform.secret_source.created`. One that cannot be reached yet, or
 * refuses the platform, is registered all the same: some are configured
 * only then. One that speaks another contract is not.
 *
 * @param context - The context of the request.
 * @param input - The source.
 * @returns The source with what it answered, or why it was not registered.
 */
export async function createSecretSource(
  context: IRequestContext,
  input: ICreateSecretSourceArgs,
): Promise<IResult<ICheckedSecretSource, IRequestError>> {
  const tenant = await permittedSourceTenantOf(context);
  if (!tenant.isOk) return tenant;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const available = await assertFeatureBeforeCall(context, tenant.value.id, "connect_secret_sources");
  if (!available.isOk) return available;
  const url = sourceUrlOf(input);
  if (!url.isOk) return url;
  const state = await checkSource(context, tenant.value, { url: url.value });
  if (state.status === "incompatible") return err(incompatibleSourceError());
  return runFeatureTransaction(context, {
    tenantId: tenant.value.id,
    feature: "connect_secret_sources",
    work: async (transaction): Promise<IResult<ICheckedSecretSource, IRequestError>> => {
      const source = await insertSecretSource(transaction, {
        ...input,
        id: createUuidV7(),
        url: url.value,
      });
      if (source === undefined) {
        return err({
          code: "slug_taken",
          detail: "The organization already has a secret source with this slug.",
          source: { pointer: "/data/attributes/slug" },
        });
      }
      await emitEvent(transaction, {
        type: "platform.secret_source.created",
        actor: principalActorOf(context),
        data: sourceEventDataOf(source),
      });
      return ok({ source, state });
    },
  });
}
