import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { ICachedCredential } from "./ICachedCredential.ts";
import type { IPlatformApi } from "./IPlatformApi.ts";
import type { IServiceClientAuthentication } from "./IServiceClientAuthentication.ts";

/** What the transports of one `createServiceCredentials` share. */
export interface IServiceCredentialsContext {
  /** The client of the token endpoint's base URL. */
  readonly api: IPlatformApi;
  /** The URL of the token endpoint, the `aud` of a client assertion. */
  readonly tokenEndpoint: string;
  /** The slug of the service, the `client_id`. */
  readonly serviceSlug: string;
  /** How the service authenticates. */
  readonly authentication: IServiceClientAuthentication;
  /** Milliseconds before expiry at which a cached JWT is renewed. */
  readonly renewBeforeExpiry: number;
  /** The cached credentials by cache key. */
  readonly cache: Map<string, ICachedCredential>;
  /** Why every transport is refused, when the internal address is not usable. */
  readonly refusal?: IApiError;
}
