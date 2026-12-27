/** Props of `UserMenuItems`. */
export interface IUserMenuItemsProps {
  /** Opens the dialog with the help; only a module that provides it has one. */
  readonly onSupportSelect: () => void;
}
