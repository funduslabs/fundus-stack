/** Props of {@link SecretPath}. */
export interface ISecretPathProps {
  /** The path of the folder, shown in grey. */
  readonly path: string;
  /** The name of the secret or folder, shown in bold. */
  readonly name: string;
  /** Shows the name in grey as well, for a reference the viewer cannot look into. */
  readonly isMuted?: boolean;
  /** Classes of the text. */
  readonly className?: string;
}
