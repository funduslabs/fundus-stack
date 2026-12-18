import { Agent } from "node:https";
import { useClientKeyMaterial } from "../clients/useClientKeyMaterial.ts";
import type { ICreateClientAgentArgs } from "../interfaces/ICreateClientAgentArgs.ts";

/**
 * A keep-alive agent of `node:https` that presents a client certificate
 * and accepts a server only with a certificate of the given authorities,
 * or of a public authority when none is given, for the host name it is
 * asked for. Keep one agent per peer and certificate: a connection of the
 * agent carries only that certificate.
 *
 * @param args - The client certificate and the authorities of the server.
 * @returns The agent, or `undefined` for a certificate this package did not make.
 */
export function createClientAgent(args: ICreateClientAgentArgs): Agent | undefined {
  const key = useClientKeyMaterial().get(args.certificate);
  if (key === undefined) return undefined;
  return new Agent({
    keepAlive: true,
    cert: args.certificate.certificate,
    key,
    ...(args.authorities.length === 0 ? {} : { ca: [...args.authorities] }),
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  });
}
