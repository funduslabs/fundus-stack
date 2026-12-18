import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { findSetupTenant } from "../repositories/findSetupTenant.ts";
import { applySetupAddress } from "./applySetupAddress.ts";
import { createSetupTenant } from "./createSetupTenant.ts";
import type { ApplySetupInput } from "../interfaces/ApplySetupInput.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The start step of `platform.setup`, after the migrations and the SpiceDB
 * schema: the first start creates the one tenant of a self-hosted
 * installation, every start gives it the configured address. The section
 * changes no other tenant; without it nothing happens.
 *
 * @param context - The application context.
 * @param input - The steps of the other modules.
 * @returns Nothing, or why the step failed; the start repeats it.
 */
export async function applySetup(
  context: ApplicationContext,
  input: ApplySetupInput,
): Promise<IResult<void, RequestError>> {
  const { setup } = usePlatformConfig();
  if (setup === undefined) return ok(undefined);
  const existing = await findSetupTenant();
  if (existing === undefined) {
    return createSetupTenant(context, {
      setup,
      directory: input.directory,
      access: input.access,
      registry: input.registry,
    });
  }
  return applySetupAddress(context, { tenantId: existing.id, host: setup.address });
}
