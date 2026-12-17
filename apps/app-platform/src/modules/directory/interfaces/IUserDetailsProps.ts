import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IUserAttributes } from "./IUserAttributes.ts";

/** Props of `UserDetails` and `UserActions`. */
export interface IUserDetailsProps {
  /** The user's id. */
  readonly userId: string;
  /** The user as read, with its `ETag`. */
  readonly document: IReadDocument<IUserAttributes>;
}
