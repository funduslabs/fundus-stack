import { FundusError } from "@fundusstack/core";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { tenantUrlHostProblemOf } from "../../../shared/tenantUrlHostProblemOf.ts";
import type { CustomerServiceTargetInput } from "../interfaces/CustomerServiceTargetInput.ts";
import { certificateAuthorityProblemOf } from "./certificateAuthorityProblemOf.ts";

/**
 * Throws `422` `validation_failed` with the pointer of the first member a
 * customer service cannot use: a URL that is not `https`, that carries a
 * user name, a password, a query or a fragment, or whose host is a
 * forbidden IP address (`tenantUrlHostProblemOf`), or a certificate authority
 * that is not a PEM of usable certificate authorities
 * (`certificateAuthorityProblemOf`).
 */
export function assertCustomerServiceTarget(
  context: ApplicationContext,
  input: CustomerServiceTargetInput,
): void {
  if (input.url !== undefined) {
    const url = new URL(input.url);
    if (url.protocol !== "https:") throw invalid("/data/attributes/url", "The URL must be https.");
    if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
      throw invalid("/data/attributes/url", "The URL must have no user name, password, query or fragment.");
    }
    const problem = tenantUrlHostProblemOf(context.config, { url, throughGateway: true });
    if (problem !== undefined) throw invalid("/data/attributes/url", problem);
  }
  if (input.certificateAuthority !== undefined) {
    const problem = certificateAuthorityProblemOf(input.certificateAuthority);
    if (problem !== undefined) throw invalid("/data/attributes/certificateAuthority", problem);
  }
}

/** The `422` of one member. */
function invalid(pointer: string, detail: string): FundusError {
  return new FundusError("validation_failed", detail, { status: 422, details: { source: { pointer } } });
}
