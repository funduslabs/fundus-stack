import type { ITenant } from "./ITenant.ts";

/**
 * A call to a URL that a tenant entered or that answered for one, made
 * through the way out of the gateway (`fetchThroughWayOut`).
 */
export interface IFetchThroughWayOutArgs {
  /** The URL. */
  readonly url: string;
  /** The tenant for whom the way out makes the call. */
  readonly tenant: ITenant;
  /** `GET` when absent. */
  readonly method?: "GET" | "POST";
  /** The request headers. */
  readonly headers?: Readonly<Record<string, string>>;
  /** The request body. */
  readonly body?: string;
  /** Whether the way out refuses all private networks for the call, besides what it always refuses. */
  readonly shouldRefusePrivateNetworks?: boolean;
  /** Longest the answer may take, in milliseconds. */
  readonly timeoutMs: number;
  /** Largest body read, in bytes. */
  readonly maxBytes: number;
}
