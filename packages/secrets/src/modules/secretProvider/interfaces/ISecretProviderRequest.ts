import type { ISecretResolveContext } from "../../../interfaces/ISecretResolveContext.ts";
import type { ISecretProviderClientConfig } from "./ISecretProviderClientConfig.ts";

/**
 * One resolution request to the secret provider.
 */
export interface ISecretProviderRequest {
  /** The checked address of the provider. */
  readonly url: string;
  /** The text of the `vault://` reference. */
  readonly reference: string;
  /** The client's configuration: token and timeout. */
  readonly config: ISecretProviderClientConfig;
  /** On whose behalf the reference is resolved. */
  readonly context: ISecretResolveContext;
}
