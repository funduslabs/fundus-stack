import type { IHostModuleStatus } from "../../../interfaces/IHostModuleStatus.ts";
import type { IModuleRowState } from "../interfaces/IModuleRowState.ts";

/** The state of the administration for how far the host got with a module. */
export const MODULE_ROW_STATES: Readonly<Record<IHostModuleStatus, IModuleRowState>> = {
  ready: "active",
  loading: "loading",
  unavailable: "unavailable",
  defective: "defective",
} as const;
