import type { IMailpitEndpoint, IPostgresEndpoint, IValkeyEndpoint } from "@fundusstack/testing";

/**
 * The containers one feature run shares between its workers, as
 * `scripts/runFeatures.ts` hands them to the workers (`FUNDUS_TEST_SHARED`):
 * the network and the data stores and servers that can keep the workers'
 * scenarios apart. SpiceDB, the platform and the gateway stay per worker.
 */
export interface SharedInfrastructure {
  /** The run's network. */
  readonly network: { readonly id: string; readonly name: string };
  /** PostgreSQL; each worker has a database of its own on it. */
  readonly postgres: { readonly endpoint: IPostgresEndpoint; readonly containerId: string };
  /** Valkey; each worker uses the database whose index is its number. */
  readonly valkey: IValkeyEndpoint;
  /** Mailpit; scenarios use addresses of their own. */
  readonly mailpit: IMailpitEndpoint;
  /** The OpenTelemetry Collector, with one receiver per worker. */
  readonly otelCollector: { readonly containerId: string; readonly networkUrls: readonly string[] };
  /** The webhook receiver; scenarios post below paths of their own. */
  readonly webhookReceiver: {
    readonly containerId: string;
    readonly controlPort: number;
    readonly url: string;
    /** The same receiver at a name without a dot, inside the installation for the platform. */
    readonly internalUrl: string;
  };
  /** The MCP server that the stub products forward to; scenarios use sessions of their own. */
  readonly mcpServer: { readonly url: string };
}
