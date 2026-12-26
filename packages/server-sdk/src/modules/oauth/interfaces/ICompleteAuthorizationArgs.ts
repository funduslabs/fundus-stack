import type { IConnectionRow } from "./IConnectionRow.ts";
import type { IOAuthClientCredentials } from "./IOAuthClientCredentials.ts";
import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";
import type { IOAuthTarget } from "./IOAuthTarget.ts";

/**
 * The callback of an authorization and what it is checked against.
 */
export interface ICompleteAuthorizationArgs {
  /** The target the authorization was started for. */
  readonly target: IOAuthTarget;
  /** The client it was started with. */
  readonly client: IOAuthClientCredentials;
  /** The signed-in person; must be the one who started. */
  readonly owner: IOAuthGrantOwner;
  /** The session binding given to `startAuthorization`, from the browser session the callback arrived in. */
  readonly sessionBinding: string;
  /** The URL the callback arrived at, without the query; must be the `redirectUri` the authorization started with. */
  readonly redirectUri: string;
  /** The callback's query parameters (`code`, `state`, `iss` or `error`). */
  readonly parameters: Readonly<Record<string, unknown>>;
  /**
   * Marks the authorization `id` as used, atomically (e.g. an insert into a
   * table with a unique key, kept until `expiresAt`). Resolves `false` when
   * it was used before or `expiresAt` has passed; the code is then not
   * exchanged.
   */
  readonly consumeState: (id: string, expiresAt: Date) => Promise<boolean>;
  /** The connection row the tokens are bound to, e.g. `{ record: "connection", id }`. */
  readonly associatedData: IConnectionRow;
  /** Cancels the exchange. */
  readonly signal?: AbortSignal;
}
