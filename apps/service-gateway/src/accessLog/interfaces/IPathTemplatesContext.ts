import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../../transport/interfaces/IInternalTransport.ts";
import type { IPathTemplate } from "./IPathTemplate.ts";

/** What the functions of the path templates share: how documents are read, and what was read. */
export interface IPathTemplatesContext {
  /** The configuration of the gateway: how long a read may take. */
  readonly config: IGatewayConfig;
  /** Where a failed read is logged. */
  readonly logger: ILogger;
  /** How the gateway reaches the services. */
  readonly transport: IInternalTransport;
  /** The read documents by their URL, with when they were read. */
  readonly documents: Map<string, { readonly templates: readonly IPathTemplate[]; readonly readAt: number }>;
  /** The reads that run, by the URL of their document. */
  readonly readings: Map<string, Promise<readonly IPathTemplate[]>>;
}
