import { createUuidV7 } from "@fundusstack/core";
import { sql } from "drizzle-orm";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { CreateSetupTenantInput } from "../interfaces/CreateSetupTenantInput.ts";
import type { TenantWithOwner } from "../interfaces/TenantWithOwner.ts";
import { slugOfOrganisation } from "../mappers/slugOfOrganisation.ts";
import { readSetupState } from "../repositories/readSetupState.ts";
import { setupLockKey } from "../setupLockKey.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { insertTenantWithOwner } from "./insertTenantWithOwner.ts";
import { mailOwnerInvitation } from "./mailOwnerInvitation.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";

/** The actor of the events of what the platform creates at its start. */
const START_ACTOR = { type: "system" } as const;

/**
 * Creates the tenant of `platform.setup` with its built-in roles and the
 * invitation of its owner, once: under an advisory lock, so of replicas
 * that start together one creates it. An installation that already has
 * tenants, or whose tenant was deleted, gets none. The invitation is mailed without the start waiting for
 * it; a failure is logged, the command `send-owner-invitation` sends it
 * again.
 */
export async function createSetupTenant(
  context: ApplicationContext,
  input: CreateSetupTenantInput,
): Promise<void> {
  const { setup } = input;
  const tenantId = createUuidV7();
  const creation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<TenantWithOwner | "created" | "occupied" | "deleted"> => {
      await transaction.database.execute(sql`select pg_advisory_xact_lock(${setupLockKey})`);
      const state = await readSetupState(transaction);
      if (state !== "free") return state;
      const created = await insertTenantWithOwner(context, {
        directory: input.directory,
        access: input.access,
        registry: input.registry,
        transaction,
        actor: START_ACTOR,
        ownerEmail: setup.ownerEmail,
        tenant: {
          id: tenantId,
          slug: slugOfOrganisation(setup.organisation),
          host: setup.address,
          name: setup.organisation,
          status: "setting_up",
          defaultLocale: "en",
          settings: settingsWithDefaults(undefined),
          fromSetup: true,
        },
      });
      if (created === undefined) throw new Error("The tenant of platform.setup could not be created.");
      return created;
    },
  });
  if (creation === "created") return;
  if (creation === "deleted") {
    context.logger.info("platform.setup creates no tenant: a tenant of this installation was deleted");
    return;
  }
  if (creation === "occupied") {
    context.logger.warn(
      "platform.setup creates no tenant: the installation already has tenants it did not create",
    );
    return;
  }
  context.logger.info("tenant of platform.setup created", { tenantId });
  // A step that fails here is repeated by the outbox (`completeSetupOfCreatedTenant`).
  await completeTenantSetup(context, { tenantId }).catch((error: unknown) => {
    context.logger.warn("tenant setup not complete", { tenantId, error });
  });
  // Not awaited: a mail server that does not answer must not hold back the start. It never rejects.
  void mailOwnerInvitation(context, {
    directory: input.directory,
    ...creation,
    ownerEmail: setup.ownerEmail,
  });
}
