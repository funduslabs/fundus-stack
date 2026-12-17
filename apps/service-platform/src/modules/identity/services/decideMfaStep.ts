import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { MfaStep } from "../interfaces/MfaStep.ts";
import type { MfaStepInput } from "../interfaces/MfaStepInput.ts";
import { listActiveMfaFactors } from "../repositories/listActiveMfaFactors.ts";

/**
 * What a sign-in needs after the address is proven (ADR G-0012 §3.4): a
 * code of an authenticator app when there is one; otherwise enrolling one
 * for operators, break-glass users and tenants that require MFA; else
 * nothing.
 */
export async function decideMfaStep(_context: RequestContext, input: MfaStepInput): Promise<MfaStep> {
  const factors = await listActiveMfaFactors(input.transaction, { subjectId: input.subjectId });
  if (factors.length > 0) return "mfa_required";
  if (input.realm.kind === "operator") return "mfa_enrollment_required";
  const user = await findUserById(input.transaction, { userId: input.subjectId });
  const required = input.realm.tenant.settings.security.mfaRequired || user?.breakGlass === true;
  return required ? "mfa_enrollment_required" : "none";
}
