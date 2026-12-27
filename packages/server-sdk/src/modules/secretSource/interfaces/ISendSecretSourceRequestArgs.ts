import type { ISecretResolveContext } from "../../secrets/interfaces/ISecretResolveContext.ts";
import type { ISecretSourceClientConfig } from "./ISecretSourceClientConfig.ts";

/** One request of the client of a secret source. */
export interface ISendSecretSourceRequestArgs {
  /** The URL of the operation, below the checked URL of the source. */
  readonly url: string;
  /** The JSON:API document of a `POST`; a `GET` without one. */
  readonly body?: unknown;
  /** The `aud` of the token: the URL of the source. */
  readonly audience: string;
  /** The client's configuration: token, fetch and timeout. */
  readonly config: ISecretSourceClientConfig;
  /** On whose behalf the client calls. */
  readonly context: ISecretResolveContext;
}
