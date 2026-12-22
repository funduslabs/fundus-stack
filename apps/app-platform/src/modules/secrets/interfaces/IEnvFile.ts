/** A `.env` file to import. */
export interface IEnvFile {
  /** Its content, which holds values of secrets. */
  readonly content: string;
  /** Whether a secret the folder already has gets the new value. */
  readonly shouldReplace: boolean;
}
