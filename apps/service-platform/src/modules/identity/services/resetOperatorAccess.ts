import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { operatorPartition } from "../../../shared/operatorPartition.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { OperatorAccessReset } from "../interfaces/OperatorAccessReset.ts";
import type { OperatorAccessResetInput } from "../interfaces/OperatorAccessResetInput.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { deleteSignInRowsOfSubject } from "../repositories/deleteSignInRowsOfSubject.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { operatorIdOf } from "./operatorIdOf.ts";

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
 */
export async function resetOperatorAccess(
  context: ApplicationContext,
  input: OperatorAccessResetInput,
): Promise<OperatorAccessReset> {
  const email = input.email.toLowerCase();
  if (!context.config.operators.some((operator) => operator.toLowerCase() === email)) {
    throw new FundusError("not_found", `${input.email} is no operator of platform.operators.`, {
      status: 404,
    });
  }
  const operatorId = operatorIdOf(email);
  return withTenantTransaction(context, {
    tenantId: operatorPartition,
    work: async (transaction): Promise<OperatorAccessReset> => {
      const now = new Date();
      const sessions = await lockOpenSessionsOfSubject(transaction, {
        subjectId: operatorId,
        createdUntil: now,
      });
      const revocable = sessions.filter((session) => session.expiresAt > now);
      for (const session of revocable) {
        await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: now } });
        await emitEvent(transaction, {
          type: "platform.operator_session.revoked",
          actor: { type: "system" },
          data: { sessionId: session.id, reason: SESSION_REASON },
        });
      }
      const deletedFactorIds = await deleteMfaFactorsOfSubject(transaction, { subjectId: operatorId });
      await deleteSignInRowsOfSubject(transaction, { subjectId: operatorId });
      await emitEvent(transaction, {
        type: "platform.operator.access_reset",
        actor: { type: "system" },
        data: { operatorId, deletedFactorIds },
      });
      return { operatorId, deletedFactorIds, revokedSessions: revocable.length };
    },
  });
}
