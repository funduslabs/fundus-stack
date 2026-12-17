import type { IVersioned } from "../../../interfaces/IVersioned.ts";
import type { IApplicationAttributes } from "./IApplicationAttributes.ts";

/** An application as the question showed it, with the `ETag` of that state. */
export interface IVersionedApplication {
  /** The client id of the application. */
  readonly id: string;
  /** Its attributes and `ETag` as read before the question. */
  readonly current: IVersioned<IApplicationAttributes>;
}
