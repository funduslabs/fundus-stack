import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IProxyConfig } from "../../config/interfaces/IProxyConfig.ts";
import type { IInternalTransport } from "../../transport/interfaces/IInternalTransport.ts";

/** What `createPlatformOperations` needs. */
export interface ICreatePlatformOperationsArgs {
  /** The configuration of the proxy: the platform's address and how long a read may take. */
  readonly config: IProxyConfig;
  /** Where a failed read is logged. */
  readonly logger: ILogger;
  /** How the proxy reaches `service-platform`. */
  readonly transport: IInternalTransport;
}
