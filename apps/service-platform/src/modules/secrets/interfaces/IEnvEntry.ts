/** One line of a `.env` file: a name and its value. */
export interface IEnvEntry {
  /** The name. */
  readonly name: string;
  /** The value. */
  readonly value: string;
}
