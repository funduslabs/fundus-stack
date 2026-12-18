import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { sql } from "drizzle-orm";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { CreateSetupTenantInput } from "../interfaces/CreateSetupTenantInput.ts";
import type { TenantWithOwner } from "../interfaces/TenantWithOwner.ts";
import { slugOfOrganisation } from "./slugOfOrganisation.ts";
import { readSetupState } from "../repositories/readSetupState.ts";
import { setupLockKey } from "../constants/setupLockKey.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { insertTenantWithOwner } from "./insertTenantWithOwner.ts";
import { mailOwnerInvitation } from "./mailOwnerInvitation.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";

/** The actor of the events of what the platform creates at its start. */
const START_ACTOR = { type: "system" } as const;

/** What the transaction of `createSetupTenant` did. */
type SetupCreation = TenantWithOwner | "created" | "occupied" | "deleted";

/**
 * Creates the tenant of `platform.setup` with its built-in roles and the
 * invitation of its owner, once: under an advisory lock, so of replicas
 * that start together one creates it. An installation that already has
 * tenants, or whose tenant was deleted, gets none. The invitation is mailed without the start waiting for
 * it; a failure is logged, the command `send-owner-invitation` sends it
 * again.
 *
 * @param context - The application context.
 * @param input - The section `platform.setup` and the steps of the other modules.
 * @returns Nothing, or why the tenant could not be created.
 */
export async function createSetupTenant(
  context: ApplicationContext,
  input: CreateSetupTenantInput,
): Promise<IResult<void, RequestError>> {
  const tenantId = createUuidV7();
  const creation = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => createOnce(context, transaction, { ...input, tenantId }),
  });
  if (!creation.isOk) return creation;
  const created = creation.value;
  if (created === "created") return ok(undefined);
  if (created === "deleted") {
    context.logger.info("platform.setup creates no tenant: a tenant of this installation was deleted");
    return ok(undefined);
  }
  if (created === "occupied") {
    context.logger.warn(
      "platform.setup creates no tenant: the installation already has tenants it did not create",
    );
    return ok(undefined);
  }
  context.logger.info("tenant of platform.setup created", { tenantId });
  // A step that fails here is repeated by the outbox (`completeSetupOfCreatedTenant`).
  const completed = await completeTenantSetup(context, { tenantId });
  if (!completed.isOk) context.logger.warn("tenant setup not complete", { tenantId, error: completed.error });
  // Not awaited: a mail server that does not answer must not hold back the start. It never rejects.
  void mailOwnerInvitation(context, {
    directory: input.directory,
    ...created,
    ownerEmail: input.setup.ownerEmail,
  });
  return ok(undefined);
}

/** In the transaction under the advisory lock: the new tenant, or why the installation gets none. */
async function createOnce(
  context: ApplicationContext,
  transaction: TenantTransaction,
  input: CreateSetupTenantInput & { readonly tenantId: string },
): Promise<IResult<SetupCreation, RequestError>> {
  const { setup } = input;
  await transaction.database.execute(sql`select pg_advisory_xact_lock(${setupLockKey})`);
  const state = await readSetupState(transaction);
  if (state !== "free") return ok(state);
  const created = await insertTenantWithOwner(context, {
    directory: input.directory,
    access: input.access,
    registry: input.registry,
    transaction,
    actor: START_ACTOR,
    ownerEmail: setup.ownerEmail,
    tenant: {
      id: input.tenantId,
      slug: slugOfOrganisation(setup.organisation),
      host: setup.address,
      name: setup.organisation,
      status: "setting_up",
      defaultLocale: "en",
      settings: settingsWithDefaults(undefined),
      fromSetup: true,
    },
  });
  if (!created.isOk) return created;
  if (created.value === undefined) {
    return err({ code: "internal", detail: "The tenant of platform.setup could not be created." });
  }
  return ok(created.value);
}
