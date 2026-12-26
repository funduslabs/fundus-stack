/** Props of `CodeInput`. */
export interface ICodeInputProps {
  /** The label of the field. */
  readonly label: string;
  /** The hint below the field. */
  readonly description?: string | undefined;
  /** The digits entered so far. */
  readonly value: string;
  /** The user typed or pasted; called with the digits only, at most six. */
  readonly onChange: (value: string) => void;
  /** A request is in progress; the field is disabled. */
  readonly isPending: boolean;
}
