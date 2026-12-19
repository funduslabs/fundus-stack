import type { ISubjectReference } from "@fundusstack/authz";
import type { IFakeCaller } from "../interfaces/IFakeCaller.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";

/**
 * The `sub` of a caller as SpiceDB subject: the principal of an exchanged
 * JWT, else the service account of the product.
 */
export function subjectOfCaller(state: IFakePlatformState, caller: IFakeCaller): ISubjectReference {
  return caller.subject ?? { type: "service_account", id: state.manifest.slug };
}
