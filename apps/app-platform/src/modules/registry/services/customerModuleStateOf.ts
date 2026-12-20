import type { ICustomerModule } from "@fundusstack/platform-sdk";
import type { IHostModuleState } from "../../../interfaces/IHostModuleState.ts";
import { MODULE_ROW_STATES } from "../constants/MODULE_ROW_STATES.ts";
import type { IModuleRowState } from "../interfaces/IModuleRowState.ts";

/**
 * The state of a customer module: `off` when it is switched off, else as
 * far as the host got with it on this page, else `nextLoad`.
 *
 * @param module The registration.
 * @param states How far the host got with each module it loaded.
 * @returns The state, and why when it is unavailable or defective.
 */
export function customerModuleStateOf(
  module: ICustomerModule,
  states: readonly IHostModuleState[],
): { readonly state: IModuleRowState; readonly reason?: string } {
  if (module.status === "disabled") return { state: "off" };
  const loaded = states.find((state) => state.module.slug === module.slug);
  if (loaded === undefined) return { state: "nextLoad" };
  return {
    state: MODULE_ROW_STATES[loaded.status],
    ...(loaded.reason === undefined ? {} : { reason: loaded.reason }),
  };
}
