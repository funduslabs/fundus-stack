import type { IUserDetailsProps } from "./IUserDetailsProps.ts";

/** Props of `UserActions`. */
export interface IUserActionsProps extends IUserDetailsProps {
  /** The user's name. */
  readonly name: string;
  /** The page shows the signed-in user, who cannot deactivate or delete themselves. */
  readonly isSelf: boolean;
  /** Called once the user is deleted, instead of going back to the list of users. */
  readonly onDeleted?: (() => void) | undefined;
}
