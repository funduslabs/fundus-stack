import type { TcpNetConnectOpts } from "node:net";

/**
 * How `node:http` and `node:https`, which hand these options on to the
 * socket, connect to a server outside the installation.
 *
 * `autoSelectFamilyAttemptTimeout` is how long a connection to one address
 * may take before the next address of the name is tried, in milliseconds.
 * The default of Node.js is 250, after which a server is given up whose first
 * packet was lost: the system sends it again only after a second. Two
 * seconds outlast that and a slow route, and leave time for further
 * addresses within `durations.forwardTimeout` when one does not answer.
 */
export const OUTSIDE_CONNECT_OPTIONS = {
  autoSelectFamilyAttemptTimeout: 2000,
} as const satisfies Partial<TcpNetConnectOpts>;
