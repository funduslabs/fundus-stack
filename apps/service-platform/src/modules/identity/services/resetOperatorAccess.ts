import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { OPERATOR_PARTITION } from "../../../constants/OPERATOR_PARTITION.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IOperatorAccessReset } from "../interfaces/IOperatorAccessReset.ts";
import type { IResetOperatorAccessArgs } from "../interfaces/IResetOperatorAccessArgs.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { deleteSignInRowsOfSubject } from "../repositories/deleteSignInRowsOfSubject.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { operatorIdOf } from "../../../services/operatorIdOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { sql } from "drizzle-orm";

/** `reason` of the sessions the reset revokes. */
const SESSION_REASON = "operator_access_reset";

/**
 * Takes a configured operator who lost the authenticator app and the
 * recovery codes back to enrolling a new app (architecture note
 * Authentication, Locked out), for the server command
 * `reset-operator-access`: in the operator partition it revokes every open
 * session (`platform.operator_session.revoked` with the reason
 * `operator_access_reset`), deletes every authenticator app with its
 * recovery codes and every sign-in, and emits
 * `platform.operator.access_reset` by the system, also when nothing was
 * left to delete, so every use is recorded. An address that is not in
 * `platform.operators` is `404` `not_found`.
 *
 * @param context - The context of the application.
 * @param input - The address of the operator.
 * @returns What the reset did, or why it was refused.
 */
export async function resetOperatorAccess(
  context: IWorkContext,
  input: IResetOperatorAccessArgs,
): Promise<IResult<IOperatorAccessReset, IRequestError>> {
  const email = input.email.toLowerCase();
  if (!usePlatformConfig().operators.some((operator) => operator.toLowerCase() === email)) {
    return err({ code: "not_found", detail: `${input.email} is no operator of platform.operators.` });
  }
  const operatorId = operatorIdOf(email);
  return runTenantTransaction(context, {
    tenantId: OPERATOR_PARTITION,
    work: async (transaction) => {
      const revokedSessions = await revokeSessionsOf(transaction, operatorId);
      if (!revokedSessions.isOk) return revokedSessions;
      const deletedFactorIds = await deleteMfaFactorsOfSubject(transaction, { subjectId: operatorId });
      await deleteSignInRowsOfSubject(transaction, { subjectId: operatorId });
      await emitEvent(transaction, {
        type: "platform.operator.access_reset",
        actor: { type: "system" },
        data: { operatorId, deletedFactorIds },
      });
      return ok({ operatorId, deletedFactorIds, revokedSessions: revokedSessions.value });
    },
  });
}

/** Revokes the open sessions of the operator and returns how many. */
async function revokeSessionsOf(
  transaction: ITenantTransaction,
  operatorId: string,
): Promise<IResult<number, IRequestError>> {
  const now = new Date();
  const sessions = await lockOpenSessionsOfSubject(transaction, {
    subjectId: operatorId,
    createdUntil: sql`now()`,
  });
  const revocable = sessions.filter((session) => session.expiresAt > now);
  for (const session of revocable) {
    const revoked = await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: now } });
    if (!revoked.isOk) return revoked;
    await emitEvent(transaction, {
      type: "platform.operator_session.revoked",
      actor: { type: "system" },
      data: { sessionId: session.id, reason: SESSION_REASON },
    });
  }
  return ok(revocable.length);
}
