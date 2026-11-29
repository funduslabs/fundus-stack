import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";
import type { SpiceDbContext } from "../../clients/spicedb/interfaces/SpiceDbContext.ts";
import type { DatabaseContext } from "../../database/interfaces/DatabaseContext.ts";
import type { StartState } from "./StartState.ts";

/**
 * What the readiness checks need from the application context.
 */
export interface ReadinessCheckContext extends DatabaseContext, SpiceDbContext {
  /** The configuration, for the readiness timeout. */
  readonly config: PlatformConfig;
  /** Progress of the start steps. */
  readonly start: StartState;
}
