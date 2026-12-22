/** Props of `EnvContentField`. */
export interface IEnvContentFieldProps {
  /** The content of the file. */
  readonly value: string;
  /** Called with the content the user pastes, types or chooses. */
  readonly onChange: (content: string) => void;
  /** Says that the content is missing. */
  readonly isMissing: boolean;
}
