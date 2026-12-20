/** A local module of the signed-in user (`GET /auth/local-modules`), as the host loads it. */
export interface IHostLocalModule {
  /** Its id. */
  readonly id: string;
  /** The slug of the module it replaces, or of a new module. */
  readonly slug: string;
  /** The origin of its development server: `localhost` or `127.0.0.1` with a port. */
  readonly url: string;
  /** Whether the user switched it on. */
  readonly isEnabled: boolean;
}
