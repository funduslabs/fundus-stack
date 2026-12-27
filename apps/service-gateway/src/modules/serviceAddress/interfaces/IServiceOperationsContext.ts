import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "../../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../../../transport/interfaces/IInternalTransport.ts";
import type { IServiceDocument } from "./IServiceDocument.ts";

/** What the functions of the service operations share. */
export interface IServiceOperationsContext {
  /** The configuration of the gateway: how long a read may take. */
  readonly config: IGatewayConfig;
  /** Where a failed read is logged. */
  readonly logger: ILogger;
  /** How the gateway reaches the services. */
  readonly transport: IInternalTransport;
  /** The read documents, by URL. */
  readonly documents: Map<string, IServiceDocument>;
  /** The reads that run, by URL; requests arriving meanwhile wait for the same one. */
  readonly readings: Map<string, Promise<IServiceDocument>>;
}
