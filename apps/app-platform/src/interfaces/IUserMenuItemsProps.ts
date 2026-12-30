/** Props of `UserMenuItems`. */
export interface IUserMenuItemsProps {
  /** Opens the account with the profile. */
  readonly onProfileSelect: () => void;
  /** Opens the account with the user's applications. */
  readonly onApplicationsSelect: () => void;
  /** Opens the dialog with the help; only a module that provides it has one. */
  readonly onSupportSelect: () => void;
}
