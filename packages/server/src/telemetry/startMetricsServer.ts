import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import type { MetricsServer } from "./interfaces/MetricsServer.ts";
import type { MetricsServerInput } from "./interfaces/MetricsServerInput.ts";

const METRICS_PATH = "/metrics";

/**
 * Starts the Prometheus endpoint: `GET /metrics` on a port of its own, so
 * it is never reachable through the service's routes or the platform.
 * Everything else is `404`. The endpoint has no authentication; it is
 * meant for a loopback or private scrape network. A port that is taken is
 * logged as an error; the service keeps running without the endpoint.
 */
export function startMetricsServer(input: MetricsServerInput): MetricsServer {
  const server = createServer((request, response) => {
    // Compared as text: the request target is never parsed, so no target can make it throw.
    const path = (request.url ?? "").split("?", 1)[0];
    if (request.method === "GET" && path === METRICS_PATH) {
      input.exporter.getMetricsRequestHandler(request, response);
      return;
    }
    response.statusCode = 404;
    response.end();
  });
  server.unref();
  const url = new Promise<string | undefined>((resolve) => {
    server.on("error", (error) => {
      input.logger.error("prometheus endpoint failed", {
        port: input.config.port,
        reason: error.message,
      });
      resolve(undefined);
    });
    server.listen(input.config.port, input.config.host, () => {
      const { port } = server.address() as AddressInfo;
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
