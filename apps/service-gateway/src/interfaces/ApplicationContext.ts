import type { ServerApplication } from "@fundusstack/server";
import type { AddressBook } from "../addressing/interfaces/AddressBook.ts";
import type { PathTemplates } from "../accessLog/interfaces/PathTemplates.ts";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";
import type { ExchangeCache } from "../exchange/interfaces/ExchangeCache.ts";
import type { IModuleFileCache } from "./IModuleFileCache.ts";
import type { PlatformOperations } from "../exchange/interfaces/PlatformOperations.ts";
import type { InternalTransport } from "../transport/interfaces/InternalTransport.ts";
import type { TenantTransport } from "../transport/interfaces/TenantTransport.ts";

/**
 * What the gateway creates once at start. It holds no state of its own
 * beyond the configuration and what it can read again.
 */
export interface ApplicationContext extends ServerApplication {
  /** The validated `gateway` section of `fundus.config.yaml`. */
  readonly config: GatewayConfig;
  /** What the host of a request is: a tenant's address or the operator address. */
  readonly addressBook: AddressBook;
  /** The JWTs of exchanged credentials. */
  readonly exchangeCache: ExchangeCache;
  /** The files of modules with a content hash in their name, per tenant and module. */
  readonly moduleFileCache: IModuleFileCache;
  /** Which operations of the platform get a JWT instead of the credential. */
  readonly platformOperations: PlatformOperations;
  /** The path templates of the access log, from the OpenAPI documents of the services. */
  readonly pathTemplates: PathTemplates;
  /** How the gateway reaches the services of the installation: over mutual TLS with `gateway.tls`. */
  readonly transport: InternalTransport;
  /** How the gateway reaches the servers of a tenant: with the tenant's client certificate. */
  readonly tenantTransport: TenantTransport;
}
