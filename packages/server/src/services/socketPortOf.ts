/** Where the Node.js server keeps the socket's port on a request it received. */
const PORT_PATH = ["runtime", "node", "req", "socket", "localPort"] as const;

/**
 * The local port of the socket a request arrived on, which the Node.js
 * server keeps on the request (`runtime.node.req`); `undefined` for a
 * request no server received, e.g. `app.request` in tests.
 *
 * @param request - The request the server received.
 * @returns The port the server received it on, or `undefined`.
 */
export function socketPortOf(request: Request): number | undefined {
  const port = PORT_PATH.reduce<unknown>(
    (value, key) =>
      typeof value === "object" && value !== null && key in value ? Reflect.get(value, key) : undefined,
    request,
  );
  return typeof port === "number" ? port : undefined;
}
