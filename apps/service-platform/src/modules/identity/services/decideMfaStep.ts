import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { IMfaStep } from "../interfaces/IMfaStep.ts";
import type { IDecideMfaStepArgs } from "../interfaces/IDecideMfaStepArgs.ts";
import { listActiveMfaFactors } from "../repositories/listActiveMfaFactors.ts";

/**
 * What a sign-in needs after the address is proven (ADR G-0012 §3.4): a
 * code of an authenticator app when there is one; otherwise enrolling one
 * for operators, break-glass users and tenants that require MFA; else
 * nothing.
 */
export async function decideMfaStep(_context: IRequestContext, input: IDecideMfaStepArgs): Promise<IMfaStep> {
  const factors = await listActiveMfaFactors(input.transaction, { subjectId: input.subjectId });
  if (factors.length > 0) return "mfa_required";
  if (input.realm.kind === "operator") return "mfa_enrollment_required";
  const user = await findUserById(input.transaction, { userId: input.subjectId });
  const isRequired = input.realm.tenant.settings.security.isMfaRequired || user?.isBreakGlass === true;
  return isRequired ? "mfa_enrollment_required" : "none";
}
