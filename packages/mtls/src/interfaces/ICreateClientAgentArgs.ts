import type { IClientCertificate } from "./IClientCertificate.ts";

/** The arguments of `createClientAgent`. */
export interface ICreateClientAgentArgs {
  /** The client certificate to present. */
  readonly certificate: IClientCertificate;
  /** The authorities of the server, as PEM blocks; the public authorities of Node.js when empty. */
  readonly authorities: readonly string[];
}
