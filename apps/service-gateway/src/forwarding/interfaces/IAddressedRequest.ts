import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro/h3";
import type { IOperatorAddress } from "../../addressing/interfaces/IOperatorAddress.ts";
import type { ITenantAddress } from "../../addressing/interfaces/ITenantAddress.ts";

/** A request at an address of the installation, on its way to the service that serves it. */
export interface IAddressedRequest {
  /** The request, for its access log entry. */
  readonly event: H3Event;
  /** The request of the client. */
  readonly fields: IRequestFields;
  /** The path as the client sent it. */
  readonly rawPath: string;
  /** What the host of the request is; the address of one service never gets here (`serveServiceAddress`). */
  readonly address: IOperatorAddress | ITenantAddress;
}
