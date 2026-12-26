import type { Server } from "node:http";
import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { IFakePlatformState } from "./IFakePlatformState.ts";
import type { ISpiceDbEndpoint } from "./ISpiceDbEndpoint.ts";
import type { IStartedContainer } from "./IStartedContainer.ts";

/** What the operations of one running fake platform share. */
export interface IFakePlatformContext {
  /** Everything the fake platform's handlers share. */
  readonly state: IFakePlatformState;
  /** The HTTP server of the fake platform. */
  readonly server: Server;
  /** The port the server listens on. */
  readonly port: number;
  /** The base URL of the server, `http://127.0.0.1:<port>`. */
  readonly url: string;
  /** The SpiceDB the fake platform writes to. */
  readonly spiceDb: ISpiceDbEndpoint;
  /** The SpiceDB the fake platform started itself, stopped with it; `undefined` for one it was given. */
  readonly ownSpiceDb: IStartedContainer<ISpiceDbEndpoint> | undefined;
  /** The relationships of the product's own principals, written at the start and after every reset. */
  readonly productPrincipals: readonly IRelationship[];
  /** Sets where the proxy forwards to. */
  readonly setProductUrl: (url: string) => void;
}
