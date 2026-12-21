/** One secret of the fake secret source. */
export interface IRemoveSecretArgs {
  /** The tenant the secret belongs to. */
  readonly tenantId: string;
  /** The path of its folder, such as `/payments/db`. */
  readonly path: string;
  /** Its name, such as `DB_PASSWORD`. */
  readonly name: string;
}
