import type { IdentifiedActor } from "./IdentifiedActor.ts";
import type { SystemActor } from "./SystemActor.ts";

/** Who caused an event: ids only, never a name. */
export type Actor = IdentifiedActor | SystemActor;
