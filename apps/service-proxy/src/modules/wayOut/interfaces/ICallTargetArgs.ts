import type { IProtectedAddressGuard } from "@fundusstack/server-sdk/http";
import type { IWayOutCaller } from "./IWayOutCaller.ts";

/** The arguments of `callTarget`. */
export interface ICallTargetArgs {
  /** The address guard of the call. */
  readonly guard: IProtectedAddressGuard;
  /** Whether the call presents the tenant's client certificate to a server that asks for one. */
  readonly shouldPresentCertificate: boolean;
  /** The request of the service. */
  readonly request: Request;
  /** The tenant the call is made for. */
  readonly tenantId: string;
  /** The URL to call. */
  readonly url: URL;
  /** The customer service of the tenant the call names: the URL must be on its origin, and its authority is trusted. */
  readonly customerService?: IWayOutCaller["customerService"];
}
