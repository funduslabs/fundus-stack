import type { ApiToken } from "./ApiToken.ts";

/** A token just created and its secret, which the platform shows this once. */
export interface CreatedApiToken {
  /** The token. */
  readonly token: ApiToken;
  /** The secret (`meta.secret`); it cannot be read again. */
  readonly secret: string;
}
