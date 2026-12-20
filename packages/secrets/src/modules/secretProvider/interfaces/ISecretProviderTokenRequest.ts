import type { ISecretResolveContext } from "../../../interfaces/ISecretResolveContext.ts";
import type { SECRET_PROVIDER_AUDIENCE } from "../constants/SECRET_PROVIDER_AUDIENCE.ts";

/**
 * What the client asks a token for: the tenant of the reference and the
 * provider's audience.
 */
export interface ISecretProviderTokenRequest extends ISecretResolveContext {
  /** The `aud` the token must have: `SECRET_PROVIDER_AUDIENCE`. */
  readonly audience: typeof SECRET_PROVIDER_AUDIENCE;
}
