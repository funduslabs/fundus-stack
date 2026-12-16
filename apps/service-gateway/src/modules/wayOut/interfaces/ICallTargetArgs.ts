import type { ProtectedAddressGuard } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";

/** The arguments of `callTarget`. */
export interface ICallTargetArgs {
  /** The application. */
  readonly application: ApplicationContext;
  /** The address guard of the way out. */
  readonly guard: ProtectedAddressGuard;
  /** The request of the service. */
  readonly request: Request;
  /** The tenant the call is made for. */
  readonly tenantId: string;
  /** The URL to call. */
  readonly url: URL;
}
