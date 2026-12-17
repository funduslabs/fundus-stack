/**
 * How the scenario reaches a service over mutual TLS: the authority it
 * trusts and the client certificate it presents, if any.
 */
export interface ServiceTls {
  /** The certificate of the authority the server's certificate must chain to. */
  readonly authorityFile: string;
  /** The client certificate and its key; none without. */
  readonly client?: { readonly certificateFile: string; readonly privateKeyFile: string };
}
