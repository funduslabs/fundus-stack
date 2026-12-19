import { createServer } from "node:http";
import type { IMetricsServer } from "../interfaces/IMetricsServer.ts";
import type { IStartMetricsServerArgs } from "../interfaces/IStartMetricsServerArgs.ts";

const METRICS_PATH = "/metrics";

/**
 * Starts the Prometheus endpoint: `GET /metrics` on a port of its own, so
 * it is never reachable through the service's routes or the platform.
 * Everything else is `404`. The endpoint has no authentication; it is
 * meant for a loopback or private scrape network. A port it cannot listen
 * on ends the process with exit code 1, as a taken service port does:
 * every service must expose its metrics (policy § 10.2 (1)).
 *
 * @param input - The Prometheus exporter, the port and address to listen on and the logger.
 * @returns The URL the endpoint listens on and a function that closes it.
 */
export function startMetricsServer(input: IStartMetricsServerArgs): IMetricsServer {
  const server = createServer((request, response) => {
    // Compared as text: the request target is never parsed, so no target can make it throw.
    const path = (request.url ?? "").split("?", 1)[0];
    if (request.method === "GET" && path === METRICS_PATH) {
      input.exporter.getMetricsRequestHandler(request, response);
      return;
    }
    response.writeHead(404).end();
  });
  server.unref();
  const url = new Promise<string>((resolve) => {
    server.on("error", (error) => {
      input.logger.error("prometheus endpoint cannot listen", { error });
      // Ends the process once the entry is written; stdout is asynchronous on pipes.
      process.stdout.write("", () => process.exit(1));
    });
    server.listen(input.config.port, input.config.host, () => {
      // Listening on a host and port, the address is an AddressInfo, never a pipe name.
      const address = server.address();
      const port = typeof address === "object" && address !== null ? address.port : input.config.port;
      resolve(`http://${urlHostOf(input.config.host)}:${port}${METRICS_PATH}`);
    });
  });
  return {
    url,
    // Waits for the attempt to listen, so a server closed right after start cannot open afterwards.
    close: async () => {
      await url;
      if (!server.listening) return;
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}

/** The host to put into the endpoint's URL: a local name for wildcard addresses, IPv6 in brackets. */
function urlHostOf(host: string): string {
  if (host === "0.0.0.0" || host === "::") return "localhost";
  return host.includes(":") ? `[${host}]` : host;
}
