import type { Agent } from "node:https";
import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IRenewingCertificate } from "@fundusstack/server-sdk/mtls";
import type { IAddressGuard, IProtectedAddressGuard } from "@fundusstack/server-sdk/http";
import type { IGatewayConfig } from "../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "./IInternalTransport.ts";

/** What the functions of the tenant transport share: its settings, the certificates and the agents. */
export interface ITenantTransportContext {
  /** The configuration of the gateway. */
  readonly config: IGatewayConfig;
  /** How the gateway reaches `service-platform`, which signs the certificates. */
  readonly transport: IInternalTransport;
  /** Where a failed renewal is logged. */
  readonly logger: ILogger;
  /** The address guard of the way out; absent without `gateway.wayOut`. */
  readonly guard?: IProtectedAddressGuard;
  /** The client certificate of each tenant. */
  readonly certificates: Map<string, IRenewingCertificate>;
  /** The agent of each tenant and server authority, with the certificate version and guard it was made with. */
  readonly pools: Map<
    string,
    { readonly version: number; readonly guard: IAddressGuard; readonly agent: Agent }
  >;
  /** Agents of an older certificate or guard, destroyed once no request uses them. */
  readonly retired: Set<Agent>;
}
