import type { IServiceCredential } from "./IServiceCredential.ts";

/**
 * The service account of a service of the installation that acts for the
 * installation and no tenant: the service that manages the demos, at the
 * internal address.
 */
export interface IInstallationServicePrincipal {
  /** Kind of principal. */
  readonly type: "service_account";
  /** The slug of the service. */
  readonly id: string;
  /** It belongs to no tenant. */
  readonly tenantId?: undefined;
  /** How the request was authenticated: its own JWT. */
  readonly credential: IServiceCredential;
}
