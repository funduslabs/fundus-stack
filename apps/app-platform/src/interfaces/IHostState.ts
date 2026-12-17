import type { IHostModuleState } from "./IHostModuleState.ts";
import type { IHostSession } from "./IHostSession.ts";

/** Everything the host knows after it started. */
export interface IHostState {
  /** The session of the page. */
  readonly session: IHostSession;
  /** Every module of the tenant in the order of the list, as far as the host got with it. */
  readonly modules: readonly IHostModuleState[];
}
