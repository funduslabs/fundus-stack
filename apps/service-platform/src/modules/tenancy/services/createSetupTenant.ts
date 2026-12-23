import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { sql } from "drizzle-orm";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICreateSetupTenantArgs } from "../interfaces/ICreateSetupTenantArgs.ts";
import { slugOfOrganisation } from "./slugOfOrganisation.ts";
import { readSetupState } from "../repositories/readSetupState.ts";
import { SETUP_LOCK_KEY } from "../constants/SETUP_LOCK_KEY.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { insertTenantWithOwner } from "./insertTenantWithOwner.ts";
import { mailOwnerInvitation } from "./mailOwnerInvitation.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { ISetupCreation } from "../interfaces/ISetupCreation.ts";

/** The actor of the events of what the platform creates at its start. */
const START_ACTOR = { type: "system" } as const;

/**
 * Creates the tenant of `platform.setup` with its built-in roles and the
 * invitation of its owner, once: under an advisory lock, so of replicas
 * that start together one creates it. An installation that already has
 * tenants, or whose tenant was deleted, gets none. The invitation mail is
 * queued with it; over SMTP it is sent without the start waiting for it, a
 * failure is logged, and the command `send-owner-invitation` sends it again.
 *
 * @param context - The logger and span of the work.
 * @param input - The section `platform.setup` and the steps of the other modules.
 * @returns Nothing, or why the tenant could not be created.
 */
export async function createSetupTenant(
  context: IWorkContext,
  input: ICreateSetupTenantArgs,
): Promise<IResult<void, IRequestError>> {
  const tenantId = createUuidV7();
  const mails = await openMailBatch(tenantId);
  if (!mails.isOk) return mails;
  const creation = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => createOnce(transaction, { ...input, tenantId, mails: mails.value }),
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
  void mailOwnerInvitation(context, { tenantId, mails: mails.value });
  return ok(undefined);
}

/** In the transaction under the advisory lock: the new tenant, or why the installation gets none. */
async function createOnce(
  transaction: ITenantTransaction,
  input: ICreateSetupTenantArgs & { readonly tenantId: string; readonly mails: IMailBatch },
): Promise<IResult<ISetupCreation, IRequestError>> {
  const { setup } = input;
  await transaction.database.execute(sql`select pg_advisory_xact_lock(${SETUP_LOCK_KEY})`);
  const state = await readSetupState(transaction);
  if (state !== "free") return ok(state);
  const created = await insertTenantWithOwner({
    directory: input.directory,
    mails: input.mails,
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
      isFromSetup: true,
    },
  });
  if (!created.isOk) return created;
  if (created.value === undefined) {
    return err({ code: "internal", detail: "The tenant of platform.setup could not be created." });
  }
  return ok(created.value);
}
