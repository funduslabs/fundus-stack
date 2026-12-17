/** The attributes of a role the screens show. */
export interface IRoleAttributes {
  /** Its name. */
  readonly name?: string;
  /** Its description. */
  readonly description?: string;
  /** Which built-in role it is, or `null` for a custom role. */
  readonly builtIn?: "owner" | "admin" | "member" | null;
}
