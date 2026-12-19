import type { IRequestFields } from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { IAddress } from "../../addressing/interfaces/IAddress.ts";

/** A request at an address of the installation, on its way to the service that serves it. */
export interface IAddressedRequest {
  /** The request, for its access log entry. */
  readonly event: H3Event;
  /** The request of the client. */
  readonly fields: IRequestFields;
  /** The path as the client sent it. */
  readonly rawPath: string;
  /** What the host of the request is. */
  readonly address: IAddress;
}
