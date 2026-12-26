import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../../transport/interfaces/IInternalTransport.ts";

/** What `createPlatformOperations` needs. */
export interface ICreatePlatformOperationsArgs {
  /** The configuration of the gateway: the platform's address and how long a read may take. */
  readonly config: IGatewayConfig;
  /** Where a failed read is logged. */
  readonly logger: ILogger;
  /** How the gateway reaches `service-platform`. */
  readonly transport: IInternalTransport;
}
