import type { ICreateMtlsServerOptionsArgs } from "../interfaces/ICreateMtlsServerOptionsArgs.ts";
import type { IMtlsServerSettings } from "../interfaces/IMtlsServerSettings.ts";
import { useTlsMaterial } from "../clients/useTlsMaterial.ts";

/**
 * Options for a Node.js HTTPS or HTTP/2 server that requires a client
 * certificate of the identity's authority, such as the `node` options of a
 * Nitro server entry. A connection that names the server (SNI, which every
 * client that connects by host name sends) gets the secure context of the
 * current files, so a renewed certificate or authority is used without a
 * restart; a connection to a bare IP address gets the files of the start.
 *
 * @param args - The identity of the server and whether to refuse in the handshake.
 * @returns The server options, or `undefined` for an identity this package did not make.
 */
export function createMtlsServerOptions(args: ICreateMtlsServerOptionsArgs): IMtlsServerSettings | undefined {
  const current = useTlsMaterial().get(args.identity);
  if (current === undefined) return undefined;
  const material = current();
  return {
    cert: material.certificate,
    key: material.privateKey,
    ca: material.authorities,
    requestCert: true,
    rejectUnauthorized: args.shouldRejectInHandshake ?? true,
    minVersion: "TLSv1.2",
    // Without it a streamed answer waits about 40 ms for the client's delayed acknowledgement of its start.
    noDelay: true,
    SNICallback: (_serverName, callback) => callback(null, current().secureContext),
  };
}
