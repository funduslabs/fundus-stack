import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { IUserFactor } from "../interfaces/IUserFactor.ts";
import { findMfaFactor } from "../repositories/findMfaFactor.ts";

/**
 * Reads one authenticator app of a user; someone else's is `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the app.
 * @returns The app, or `404`.
 */
export async function readUserMfaFactor(
  context: IRequestContext,
  input: IUserFactor,
): Promise<IResult<IMfaFactor, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const factor = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findMfaFactor(transaction, { factorId: input.factorId }),
  });
  if (factor === undefined || factor.subjectId !== input.userId)
    return err(notFoundError("The authenticator app"));
  return ok(factor);
}
