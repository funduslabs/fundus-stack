import { isIP } from "node:net";

/**
 * Whether a URL is inside the cluster of the installation, so a secret source
 * there may be reached over plain HTTP: a loopback address, `localhost`, a
 * name without a dot (a service of the namespace), or a name ending in `.svc`
 * or `.cluster.local`.
 *
 * @param url - The URL of the source.
 * @returns Whether its host is inside the cluster.
 */
export function isInternalAddress(url: URL): boolean {
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1").toLowerCase();
  if (isIP(host) === 4) return host.startsWith("127.");
  if (isIP(host) === 6) return host === "::1";
  return (
    host === "localhost" || !host.includes(".") || host.endsWith(".svc") || host.endsWith(".cluster.local")
  );
}
