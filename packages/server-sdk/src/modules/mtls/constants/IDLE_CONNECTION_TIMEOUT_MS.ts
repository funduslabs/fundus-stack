/**
 * How long a kept-alive connection of an agent may stay unused before the
 * agent closes it. Node.js agents ignore the `Keep-Alive: timeout` a server
 * announces, so without it a connection waits until the server closes it,
 * and a request sent just then fails with `ECONNRESET`. It is shorter than
 * the idle limit of common servers (5 s for Node.js, 2 s for gunicorn); a
 * request that is running is not affected.
 */
export const IDLE_CONNECTION_TIMEOUT_MS: number = 1_000;
