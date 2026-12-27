import type { ITlsIdentity } from "./ITlsIdentity.ts";

/** The arguments of `createMtlsServerOptions`. */
export interface ICreateMtlsServerOptionsArgs {
  /** The TLS identity of the server. */
  readonly identity: ITlsIdentity;
  /**
   * Whether a client without a trusted certificate is refused in the
   * handshake (the default). With `false` the handshake completes and the
   * service refuses every request whose peer `isAuthorizedPeer` does not
   * accept, which lets it answer a health probe that has no certificate.
   */
  readonly shouldRejectInHandshake?: boolean;
}
