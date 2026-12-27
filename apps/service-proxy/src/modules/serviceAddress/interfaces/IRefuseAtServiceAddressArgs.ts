import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro/h3";

/** What `refuseAtServiceAddress` needs. */
export interface IRefuseAtServiceAddressArgs {
  /** The request, for its access log entry. */
  readonly event: H3Event;
  /** The request of the client. */
  readonly fields: IRequestFields;
  /** The slug of the service whose limit counts; the host while the platform does not say which service it is. */
  readonly service: string;
  /** Whether the path is below the API of the service; its slug is then logged. */
  readonly isOfService: boolean;
}
