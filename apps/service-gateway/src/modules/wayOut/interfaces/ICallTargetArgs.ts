import type { IProtectedAddressGuard } from "@fundusstack/server";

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
}
