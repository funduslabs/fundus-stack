/** Props of {@link SecretField}. */
export interface ISecretFieldProps {
  /** The reference of the chosen secret, `secret://<folder>/<NAME>`; `null` for none. Never a value. */
  readonly value: string | null;
  /**
   * Called with the reference of the secret the user chose or created, or `null` when they removed it.
   * Without it, the field only displays the secret.
   */
  readonly onChange?: (value: string | null) => void;
  /** The secret cannot be changed; taken from a surrounding `Field` by default. */
  readonly disabled?: boolean;
  /** The secret can be changed but not removed; taken from a surrounding `Field` by default. */
  readonly required?: boolean;
  /** The name a new secret starts with, e.g. what the product calls it: `GITHUB_TOKEN`. */
  readonly suggestedName?: string;
  /** The path of the folder that opens while no secret is chosen, e.g. `/mcp`; `/` by default. */
  readonly defaultFolder?: string;
}
