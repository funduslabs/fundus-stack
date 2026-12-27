import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro/h3";
import type { IServiceAddress } from "../../../addressing/interfaces/IServiceAddress.ts";

/** What `serveServiceAddress` needs. */
export interface IServeServiceAddressArgs {
  /** The request, for its access log entry. */
  readonly event: H3Event;
  /** The request of the client. */
  readonly fields: IRequestFields;
  /** The path as the client sent it. */
  readonly rawPath: string;
  /** The address the request came to. */
  readonly address: IServiceAddress;
}
