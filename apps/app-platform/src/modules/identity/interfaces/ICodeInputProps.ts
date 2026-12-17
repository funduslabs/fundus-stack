/** Props of `CodeInput`. */
export interface ICodeInputProps {
  /** The field's label. */
  readonly label: string;
  /** The digits entered so far. */
  readonly value: string;
  /** Why the platform refused the code, if it did. */
  readonly error?: string | undefined;
  /** The field is locked while the code is checked. */
  readonly disabled?: boolean;
  /** Called with the digits after every change. */
  readonly onChange: (value: string) => void;
}
