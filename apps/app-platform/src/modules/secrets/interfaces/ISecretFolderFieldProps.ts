/** Props of `SecretFolderField`. */
export interface ISecretFolderFieldProps {
  /** The paths of the folders a secret can be created in. */
  readonly paths: readonly string[];
  /** The chosen path. */
  readonly value: string;
  /** Called with the path the user chooses. */
  readonly onChange: (path: string) => void;
}
