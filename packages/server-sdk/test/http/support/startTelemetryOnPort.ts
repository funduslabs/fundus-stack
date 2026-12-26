/**
 * @file Run as a process of its own by `telemetry.test.ts`: creates the
 * telemetry of a service with its Prometheus endpoint on the port of the
 * first argument, as a service does at start, and keeps running.
 */
import { createLogger } from "@fundusstack/platform-sdk/core";
import { createTelemetry, telemetryConfigSchema } from "@fundusstack/server-sdk/http";

createTelemetry({
  config: telemetryConfigSchema.parse({ prometheus: { port: Number(process.argv[2]), host: "127.0.0.1" } }),
  build: { name: "demo", version: "1.2.3" },
  logger: createLogger({ service: { name: "service-test", version: "0.0.0" } }),
});
// Keeps the process alive; the endpoint's server does not (`unref`).
setInterval(() => {}, 60_000);
