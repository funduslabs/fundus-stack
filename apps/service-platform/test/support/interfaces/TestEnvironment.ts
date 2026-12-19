import type { IMtlsFetch } from "@fundusstack/mtls";
import type { IOtelRecords, IServiceContainer } from "@fundusstack/testing";
import type { StartedNetwork } from "testcontainers";
import type { StubProduct } from "../../stubs/interfaces/StubProduct.ts";
import type { WebhookReceiver } from "./WebhookReceiver.ts";
import type { InternalCertificates } from "./InternalCertificates.ts";
import type { StartedContainers } from "./StartedContainers.ts";
import type { TestIdentity } from "./TestIdentity.ts";

/**
 * Everything one test run starts: containers, stubs and the service. Shared
 * by all scenarios of a run; scenarios stay independent through fresh
 * tenants and unique addresses.
 */
export interface TestEnvironment extends StartedContainers {
  /** The entry of the installation under test: `service-gateway` on the public port, which every request passes. */
  readonly service: IServiceContainer;
  /** The way out of the gateway, on a port of its own that only services call. */
  readonly wayOutUrl: string;
  /** The same way out, as the test process reaches it on its published port. */
  readonly localWayOutUrl: string;
  /** `service-platform` behind the gateway, on a port of its own, reached over mutual TLS only. */
  readonly platform: IServiceContainer;
  /** The run's internal authority, with the certificates of the platform, the gateway and the stub product. */
  readonly certificates: InternalCertificates;
  /** A `fetch` over mutual TLS with the platform's certificate, as a service calls the way out or the stub product. */
  readonly internalFetch: IMtlsFetch["fetch"];
  /** The stub product that records requests and verifies platform JWTs. */
  readonly stubProduct: StubProduct;
  /** The image of `app-platform` over mutual TLS with the run's internal authority, which the gateways forward to. */
  readonly hostServer: { readonly url: string; readonly stop: () => Promise<void> };
  /** The image of `app-platform` over plain HTTP, for a gateway without mutual TLS. */
  readonly plainHostServer: { readonly url: string; readonly stop: () => Promise<void> };
  /** The webhook receiver that records deliveries. */
  readonly webhookReceiver: WebhookReceiver;
  /** What this worker's receiver of the run's OpenTelemetry Collector received, where the services export their traces and metrics. */
  readonly otlpCollector: IOtelRecords & { readonly stop: () => void };
  /** The collector's OTLP/HTTP receiver on the run's network, as the services' configurations name it. */
  readonly otlpEndpoint: string;
  /** URL of the service's Prometheus endpoint, on a port of its own. */
  readonly metricsUrl: string;
  /** URL of the gateway's Prometheus endpoint, on a port of its own. */
  readonly gatewayMetricsUrl: string;
  /** The `fundus.config.yaml` of `platform`, for the server commands of a scenario without an installation of its own. */
  readonly configFile: string;
  /** Folder of the run's files: config files and service logs. */
  readonly runDirectory: string;
  /** The network of the run, where the services' containers reach each other and the data stores by name. */
  readonly network: StartedNetwork;
  /**
   * The networks of the proxies the services trust: the subnet of `network`,
   * where the gateways are, and Docker's bridges (`172.16.0.0/12`), from whose
   * gateway addresses the published ports' proxy connects.
   */
  readonly trustedNetworks: readonly string[];
  /** The private address of this machine where the stubs of the run listen, reachable from the containers. */
  readonly hostAddress: string;
  /** The harness operator and the operator pool. */
  readonly identity: TestIdentity;
}
