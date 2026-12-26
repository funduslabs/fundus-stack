import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { findSetupTenant } from "../repositories/findSetupTenant.ts";
import { applySetupAddress } from "./applySetupAddress.ts";
import { createSetupTenant } from "./createSetupTenant.ts";
import type { IApplySetupArgs } from "../interfaces/IApplySetupArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The start step of `platform.setup`, after the migrations and the SpiceDB
 * schema: the first start creates the one tenant of a self-hosted
 * installation, every start gives it the configured address. The section
 * changes no other tenant; without it nothing happens.
 *
 * @param context - The logger and span of the work.
 * @param input - The steps of the other modules.
 * @returns Nothing, or why the step failed; the start repeats it.
 */
export async function applySetup(
  context: IWorkContext,
  input: IApplySetupArgs,
): Promise<IResult<void, IRequestError>> {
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
