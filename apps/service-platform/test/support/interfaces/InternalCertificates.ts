/**
 * The files of the internal authority of a scenario: the authority, the
 * certificates of the platform and the gateway with their keys, and a
 * client certificate of another authority.
 */
export interface InternalCertificates {
  /** The certificate of the internal authority. */
  readonly authorityFile: string;
  /** The platform's certificate (server and client, for `localhost`) and its key. */
  readonly platform: { readonly certificateFile: string; readonly privateKeyFile: string };
  /** The gateway's client certificate and its key. */
  readonly gateway: { readonly certificateFile: string; readonly privateKeyFile: string };
  /** A client certificate of another authority and its key. */
  readonly stranger: { readonly certificateFile: string; readonly privateKeyFile: string };
}
