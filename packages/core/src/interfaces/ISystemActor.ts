import type { IActorDelegate } from "./IActorDelegate.ts";

/** The service itself, without a caller. */
export interface ISystemActor {
  readonly type: "system";
  readonly id?: never;
  readonly act?: IActorDelegate | undefined;
}
