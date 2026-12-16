import type { SubjectReference } from "@fundusstack/authz";
import type { FakeCaller } from "../interfaces/FakeCaller.ts";
import type { FakePlatformState } from "../interfaces/FakePlatformState.ts";

/**
 * The `sub` of a caller as SpiceDB subject: the principal of an exchanged or
 * forwarded JWT, else the service account of the product.
 */
export function subjectOfCaller(state: FakePlatformState, caller: FakeCaller): SubjectReference {
  return caller.subject ?? { type: "service_account", id: state.manifest.slug };
}
