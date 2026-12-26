import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IStaticServerConfig } from "./IStaticServerConfig.ts";

/** The arguments of `startStaticServer`. */
export interface IStartStaticServerArgs {
  /** The configuration. */
  readonly config: IStaticServerConfig;
  /** Where it reports that renewed TLS files cannot be read. */
  readonly logger: ILogger;
}
