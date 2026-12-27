/** The service of a module of the installation that belongs to no product. */
export interface IModuleService {
  /** The slug of the module, the path segment in `/api/<slug>/…` and the `aud` of the JWT for the service. */
  readonly slug: string;
  /** Where `service-proxy` sends the calls. */
  readonly origin: string;
}
