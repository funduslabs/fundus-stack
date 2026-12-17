import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { findSetupTenant } from "../repositories/findSetupTenant.ts";
import { applySetupAddress } from "./applySetupAddress.ts";
import { createSetupTenant } from "./createSetupTenant.ts";
import type { ApplySetupInput } from "../interfaces/ApplySetupInput.ts";

/**
 * The start step of `platform.setup`, after the migrations and the SpiceDB
 * schema: the first start creates the one tenant of a self-hosted
 * installation, every start gives it the configured address. The section
 * changes no other tenant; without it nothing happens.
 */
export async function applySetup(context: ApplicationContext, input: ApplySetupInput): Promise<void> {
  const { setup } = context.config;
  if (setup === undefined) return;
  const existing = await findSetupTenant(context);
  if (existing === undefined)
    await createSetupTenant(context, {
      setup,
      directory: input.directory,
      access: input.access,
      registry: input.registry,
    });
  else await applySetupAddress(context, { tenantId: existing.id, host: setup.address });
}
