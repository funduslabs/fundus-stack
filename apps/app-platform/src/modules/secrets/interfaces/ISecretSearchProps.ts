/** Props of `SecretSearch`. */
export interface ISecretSearchProps {
  /** The text in the search field. */
  readonly value: string;
  /** Called with the new text. */
  readonly onChange: (value: string) => void;
}
