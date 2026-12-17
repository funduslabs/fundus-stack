/**
 * The files of an internal authority: the authority, the certificates of
 * the platform, the gateway, the stub product and app-platform with their keys, and a
 * client certificate of another authority.
 */
export interface InternalCertificates {
  /** The certificate of the internal authority. */
  readonly authorityFile: string;
  /** The platform's certificate (server and client, for `localhost`) and its key. */
  readonly platform: { readonly certificateFile: string; readonly privateKeyFile: string };
  /** The gateway's client certificate and its key. */
  readonly gateway: { readonly certificateFile: string; readonly privateKeyFile: string };
  /** The stub product's server certificate (for `localhost`) and its key. */
  readonly product: { readonly certificateFile: string; readonly privateKeyFile: string };
  /** The server certificate of the image of `app-platform` (for `localhost`) and its key. */
  readonly appPlatform: { readonly certificateFile: string; readonly privateKeyFile: string };
  /** A client certificate of another authority and its key. */
  readonly stranger: { readonly certificateFile: string; readonly privateKeyFile: string };
}
