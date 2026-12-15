/**
 * The origin the development host reaches the module's development server
 * at: the address it listens on, or `127.0.0.1` when it listens on every
 * address.
 * @param host The `server.host` of the module's development server.
 * @param port The port it listens on.
 * @returns The origin.
 */
export function moduleOriginOf(host: string | undefined, port: number): string {
  if (host === undefined || host === "" || host === "0.0.0.0" || host === "::")
    return `http://127.0.0.1:${port}`;
  return host.includes(":") ? `http://[${host}]:${port}` : `http://${host}:${port}`;
}
