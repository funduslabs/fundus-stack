import type { IIdentifiedActor } from "./IIdentifiedActor.ts";
import type { ISystemActor } from "./ISystemActor.ts";

/** Who caused an event: ids only, never a name. */
export type IActor = IIdentifiedActor | ISystemActor;
