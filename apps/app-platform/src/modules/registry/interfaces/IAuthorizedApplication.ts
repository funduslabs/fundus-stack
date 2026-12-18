/** An application the user authorised, as `GET /organization/users/{userId}/authorized-applications` lists it. */
export interface IAuthorizedApplication {
  /** The client id of the application. */
  readonly id: string;
  /** What the user allowed it. */
  readonly attributes: {
    /** The name of the application. */
    readonly name: string;
    /** Whether the organization blocked the application. */
    readonly applicationStatus: "active" | "blocked";
    /** The sign-in the user allowed, with its claims; `null` when it does not sign the user in. */
    readonly signIn: { readonly claims: readonly string[] } | null;
    /** The products it acts as the user in. */
    readonly access: readonly { readonly product: string }[];
    /** When the user first allowed it. */
    readonly authorizedAt: string;
    /** When it last used its access; `null` when never. */
    readonly lastUsedAt: string | null;
  };
}
