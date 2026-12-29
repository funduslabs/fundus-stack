import type { IUsageEvent } from "./IUsageEvent.ts";

/** Leaves the time and the version out of each kind of event. */
type IContentOf<TEvent> = TEvent extends IUsageEvent ? Pick<TEvent, "name" | "properties"> : never;

/** A usage event before the store adds the time and the version. */
export type IUsageEventContent = IContentOf<IUsageEvent>;
