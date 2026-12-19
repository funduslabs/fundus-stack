import type { IHttpExchange, IServiceContainer, IMailMessage } from "@fundusstack/testing";
import type { IWorld } from "@cucumber/cucumber";
import type { BrowserContext, Page } from "playwright";
import type { StartedTestContainer } from "testcontainers";
import type { ProductRequest } from "../../stubs/interfaces/ProductRequest.ts";
import type { WebhookDelivery } from "./WebhookDelivery.ts";
import type { ClientKeyFixture } from "./ClientKeyFixture.ts";
import type { CommandResult } from "./CommandResult.ts";
import type { EventStream } from "./EventStream.ts";
import type { FreshInstallation } from "./FreshInstallation.ts";
import type { HostPage } from "./HostPage.ts";
import type { JwksServer } from "./JwksServer.ts";
import type { PendingRequest } from "./PendingRequest.ts";
import type { Principal } from "./Principal.ts";
import type { ProxiedStream } from "./ProxiedStream.ts";
import type { TenantFixture } from "./TenantFixture.ts";
import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";
import type { InternalCertificates } from "./InternalCertificates.ts";
import type { ServiceTls } from "./ServiceTls.ts";
import type { CustomerServer } from "./CustomerServer.ts";
import type { TargetServer } from "./TargetServer.ts";
import type { ICreateWayOutFetchArgs } from "@fundusstack/server";

/**
 * The Cucumber world of one scenario (`this` in every step). Created fresh
 * for each scenario by the `Before` hook; only `environment` is shared.
 */
export interface PlatformWorld extends IWorld {
  /** Containers, stubs and the service of the run. */
  environment: TestEnvironment;
  /** Random id of the scenario, part of every slug and mail address. */
  scenarioId: string;
  /** Tenants of the scenario by alias. */
  tenants: Map<string, TenantFixture>;
  /** Principals of the scenario by alias. */
  principals: Map<string, Principal>;
  /** Key pairs of the applications that sign client assertions, by alias. */
  clientKeys: Map<string, ClientKeyFixture>;
  /** JWKS servers the scenario started, closed after it. */
  jwksServers: JwksServer[];
  /** Values remembered by steps (ids, tokens, codes), used as `{name}` in paths and bodies. */
  values: Map<string, string>;
  /** The scenario's own client ("I" in the steps): address and cookies. */
  client: TestClient;
  /** Requests started without waiting for their answer (`I start sending …`), oldest first. */
  backgroundRequests: Promise<IHttpExchange>[];
  /** Headers and body for the next request. */
  pendingRequest: PendingRequest;
  /** Every exchange of the scenario, oldest first. */
  exchanges: IHttpExchange[];
  /** Adds an exchange to `exchanges`, for the steps of `@fundusstack/testing`. */
  recordExchange: (exchange: IHttpExchange) => void;
  /** The mail the last mail step found. */
  lastMail?: IMailMessage;
  /** The stub product request the last stub step found. */
  lastProductRequest?: ProductRequest;
  /** The webhook delivery the last receiver step found. */
  lastDelivery?: WebhookDelivery;
  /** Open event streams by the alias of the principal that opened them, closed after the scenario. */
  eventStreams: Map<string, EventStream>;
  /** The streamed event the last stream step found. */
  lastStreamedEvent?: Readonly<Record<string, unknown>>;
  /** The streamed answer of a product the last stream step read through the proxy. */
  lastStream?: ProxiedStream;
  /** A database the scenario created (`Given an empty database`, database tests); database steps use it instead of the run's. */
  database?: string;
  /** The data stores of the fresh installation the scenario started (`Given a fresh installation`), stopped after it. */
  installation?: FreshInstallation;
  /** Pages of the host the scenario opened in jsdom, the last one current, closed after it. */
  hostPages: HostPage[];
  /** Real browsers (Chromium) of the scenario by principal alias, closed after it. */
  browserContexts: Map<string, BrowserContext>;
  /** The page the scenario used last in a real browser. */
  browserPage?: Page;
  /** URLs the real browsers were redirected to at the applications' redirect URI, oldest first. */
  browserRedirects: string[];
  /** Console errors and failed requests of the real browsers, oldest first. */
  browserErrors: string[];
  /** Whether the scenario started a service with other operators than the run's, so the cleanup puts their relationships back. */
  operatorsReconfigured: boolean;
  /** Whether such a service ran on the run's database and so erased the harness operator's sessions and authenticator app. */
  harnessOperatorErased: boolean;
  /** Whether the scenario is tagged `@replica` and so may start service processes of its own. */
  startsReplicas: boolean;
  /** Whether the scenario runs alone (`@exclusive`), so it may pause a data store the workers share. */
  runsAlone: boolean;
  /** Extra service processes the scenario started, stopped after it. */
  replicas: IServiceContainer[];
  /** Images of `app-platform` of the scenario's own, for a gateway with its own authority, stopped after it. */
  hostServers: { readonly stop: () => Promise<void> }[];
  /** Mail servers of the scenario's own (Mailpit containers), stopped after it. */
  mailServers: StartedTestContainer[];
  /** The config file of the self-hosted installation the scenario started. */
  installationConfigFile?: string;
  /** How the last server command ended. */
  lastCommand?: CommandResult;
  /** Why the service the scenario tried to start did not start: its error with the log. */
  startFailure?: string;
  /** Port requests of the scenario go to instead of the shared service's, once the scenario started its own. */
  servicePort?: number;
  /** How the scenario reaches `servicePort` over mutual TLS; plain HTTP without. */
  serviceTls?: ServiceTls;
  /** The server of a customer service the scenario started. */
  customerServer?: CustomerServer;
  /** A server of a customer service on every address of this machine, loopback included, which the gateway must never reach. */
  internalCustomerServer?: CustomerServer;
  /** A server at a private address that closes every connection: a target the gateway cannot reach. */
  closingServer?: StartedTestContainer;
  /** The internal authority of a scenario whose platform and gateway connect over mutual TLS, and the port of that platform. */
  internalTls?: { readonly certificates: InternalCertificates; readonly platformPort: number };
  /** The server of a customer that the scenario calls through the way out, closed after it. */
  targetServer?: TargetServer;
  /** The way out and the transport of a scenario with a gateway of its own; the run's gateway when absent. */
  wayOut?: { readonly url: string; readonly fetch?: ICreateWayOutFetchArgs["fetch"] };
  /** The authority that issued the certificate of the customer's server, which the scenario's gateway trusts. */
  publicAuthorityFile?: string;
  /** Whether a busy replica claims every outbox message at its commit (`claimOutboxAtCommit`), stopped after the scenario. */
  outboxClaimedAtCommit: boolean;
  /** Containers the scenario paused, resumed after it. */
  pausedContainers: string[];
  /** Relationships the scenario took from SpiceDB, written again afterwards. */
  removedRelationships: string[];
}
