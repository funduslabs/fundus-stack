/** Props of `UserCredentials`. */
export interface IUserCredentialsProps {
  /** The user's id. */
  readonly userId: string;
  /** The user's name. */
  readonly name: string;
  /** Holds `platform.manage_users`. */
  readonly canManage: boolean;
  /** The page shows the signed-in user. */
  readonly isSelf: boolean;
}
