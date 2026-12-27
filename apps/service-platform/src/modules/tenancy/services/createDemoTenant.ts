import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import { isExampleAddress } from "../../../services/isExampleAddress.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICreateDemoTenantArgs } from "../interfaces/ICreateDemoTenantArgs.ts";
import type { IDemoTenantsCreateDocument } from "../interfaces/IDemoTenantsCreateDocument.ts";
import type { INewTenant } from "../interfaces/INewTenant.ts";
import { assertFutureExpiry } from "./assertFutureExpiry.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { insertDemoTenant } from "./insertDemoTenant.ts";
import { newTenantHostOf } from "./newTenantHostOf.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";
import { slugTakenError } from "./slugTakenError.ts";

/**
 * Creates a demo for the service that manages the demos (`insertDemoTenant`)
 * in the phase `filling`, with an invented owner, the products of
 * `platform.demos.products` and no mail to anyone, then ends its setup as for
 * every tenant (`completeTenantSetup`). The tenant always has the demo mark
 * and an address below `platform.demos.baseDomain`, when that is configured.
 * A taken slug or address is `409` `slug_taken`, whoever has it, a reserved one `409`
 * `host_reserved`; an end date that is not in the future and a real address
 * of the invented owner are `422`.
 *
 * @param context - The request context.
 * @param input - The document and the steps of the other modules.
 * @returns The new demo, or why it could not be created.
 */
export async function createDemoTenant(
  context: IRequestContext,
  input: ICreateDemoTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const { attributes } = input.document.data;
  const { slug, expiresAt, exampleOwner } = attributes;
  const isFuture = assertFutureExpiry(expiresAt);
  if (!isFuture.isOk) return isFuture;
  if (!isExampleAddress(exampleOwner.email)) return err(realAddressError());
  const host = newTenantHostOf({ slug, isDemo: true });
  if (!host.isOk) return host.error.code === "host_taken" ? err(slugTakenError(slug)) : host;
  const { service, products } = usePlatformConfig().demos;
  if (service === undefined) return err(internalError("The installation has no service for demos."));
  const tenantId = createUuidV7();
  const creation = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      insertDemoTenant(context, {
        transaction,
        operations: input.operations,
        actor: principalActorOf(context),
        filler: service.slug,
        products,
        exampleOwner,
        tenant: newDemoOf(attributes, tenantId, host.value),
      }),
  });
  if (!creation.isOk) return creation;
  if (creation.value === undefined) return err(slugTakenError(slug));
  // A step that fails here is repeated by the outbox (`completeSetupOfCreatedTenant`); the demo stays `setting_up` until then.
  const completed = await completeTenantSetup(context, { tenantId });
  if (!completed.isOk) context.logger.warn("tenant setup not complete", { tenantId, error: completed.error });
  return ok((await findTenantById({ tenantId })) ?? creation.value);
}

/** The row of the new demo: always with the mark and an end date, in the phase `filling`. */
function newDemoOf(
  attributes: IDemoTenantsCreateDocument["data"]["attributes"],
  tenantId: string,
  host: string,
): INewTenant {
  return {
    id: tenantId,
    slug: attributes.slug,
    host,
    name: attributes.name,
    status: "setting_up",
    defaultLocale: attributes.defaultLocale ?? "en",
    settings: settingsWithDefaults(undefined),
    isDemo: true,
    expiresAt: new Date(attributes.expiresAt),
    phase: "filling",
  };
}

/** The `422` of an invented owner with a real address. */
function realAddressError(): IRequestError {
  return {
    code: "validation_failed",
    detail: "The example owner needs an address at a domain reserved for examples, such as example.com.",
    source: { pointer: "/data/attributes/exampleOwner/email" },
  };
}
