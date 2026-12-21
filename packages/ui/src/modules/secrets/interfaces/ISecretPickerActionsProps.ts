/** Props of {@link SecretPickerActions}. */
export interface ISecretPickerActionsProps {
  /** The path of the open folder. */
  readonly path: string;
  /** Offers "Parent folder", unless the open folder is the root. */
  readonly canGoUp: boolean;
  /** Offers "Create new secret here". */
  readonly canCreate: boolean;
  /** Called with the path of the parent folder. */
  readonly onPathChange: (path: string) => void;
  /** Called with the path of the open folder. */
  readonly onCreate?: (path: string) => void;
}
