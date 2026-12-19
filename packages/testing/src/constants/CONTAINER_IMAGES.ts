/**
 * The container images of a service's test run, pinned so that every run,
 * every service and CI use the same versions; update them by hand.
 */
export const CONTAINER_IMAGES = {
  postgres: "postgres:18.7-alpine",
  spiceDb: "authzed/spicedb:v1.57.1",
  valkey: "valkey/valkey:9.2.1-alpine",
  mailpit: "axllent/mailpit:v1.34.0",
  vault: "hashicorp/vault:1.20.4",
  node: "node:24.24.0-alpine3.25",
  otelCollector: "otel/opentelemetry-collector-contrib:0.120.0",
} as const;
