import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import type { IFakeCaller } from "../interfaces/IFakeCaller.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";

/**
 * The `sub` of a caller as SpiceDB subject: the principal of an exchanged
 * JWT, else the service account of the product.
 *
 * @param state - The fake platform's state, whose manifest names the product.
 * @param caller - The authenticated caller of the request.
 * @returns The subject SpiceDB checks the caller as.
 */
export function subjectOfCaller(state: IFakePlatformState, caller: IFakeCaller): ISubjectReference {
  return caller.subject ?? { type: "service_account", id: state.manifest.slug };
}
