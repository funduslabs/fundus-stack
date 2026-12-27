/** Props of `SupportMenuItem`. */
export interface ISupportMenuItemProps {
  /** Opens the dialog with the help; only a module that provides it has one. */
  readonly onSelect: () => void;
}
