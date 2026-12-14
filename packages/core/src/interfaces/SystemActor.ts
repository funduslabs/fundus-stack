import type { ActorDelegate } from "./ActorDelegate.ts";

/** The service itself, without a caller. */
export interface SystemActor {
  readonly type: "system";
  readonly id?: never;
  readonly act?: ActorDelegate | undefined;
}
