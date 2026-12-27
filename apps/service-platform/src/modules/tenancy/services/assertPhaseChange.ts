import { readRelationships } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { hasOpenRelationships } from "../../../repositories/hasOpenRelationships.ts";
import { HAND_OVER_DELAY_SECONDS } from "../../../constants/HAND_OVER_DELAY_SECONDS.ts";
import { isHandOverDue } from "../repositories/isHandOverDue.ts";

/**
 * Refuses (`409` `conflict`) a phase the locked demo cannot reach now: the
 * phases go only forward, `filling`, `closing`, `handed_over`, one after the
 * other. The filling ends only after the setup of the demo. A demo is handed
 * over once, while it is active, and not before SpiceDB lost the relationship of
 * the filler and the last JWT for an invented person has expired
 * (`isHandOverDue`). The current phase is no change,
 * except that a demo is never handed over twice. The trigger
 * `tenancy_tenant_phase_forward` of the table refuses a way back as well.
 *
 * @param transaction - The transaction of the demo, which holds its lock.
 * @param tenant - The demo as stored.
 * @param phase - The phase that was asked for.
 * @returns Nothing, or the `409`.
 */
export async function assertPhaseChange(
  transaction: ITenantTransaction,
  tenant: ITenant,
  phase: ITenant["phase"],
): Promise<IResult<void, IRequestError>> {
  if (phase === "handed_over") return assertHandOverPossible(transaction, tenant);
  if (phase === tenant.phase) return ok(undefined);
  if (tenant.phase !== "filling") return conflict("The phases of a demo go only forward.");
  return tenant.status === "setting_up"
    ? conflict("The demo is still being set up; end its filling afterwards.")
    : ok(undefined);
}

/** Refuses a hand-over that is not next, or too early. */
async function assertHandOverPossible(
  transaction: ITenantTransaction,
  tenant: ITenant,
): Promise<IResult<void, IRequestError>> {
  if (tenant.phase === "filling") return conflict("End the filling with the phase closing first.");
  if (tenant.phase === "handed_over") return conflict("The demo is handed over already.");
  if (tenant.status !== "active") return conflict("Only an active demo can be handed over.");
  // Among them may be the deletion of the filler, queued with the phase closing.
  if (await hasOpenRelationships(transaction)) return conflict("The end of the filling is not applied yet.");
  const filler = await assertNoFiller(tenant.id);
  if (!filler.isOk) return filler;
  if (await isHandOverDue(transaction)) return ok(undefined);
  return conflict(
    `The demo can be handed over ${HAND_OVER_DELAY_SECONDS} seconds after its filling ended, see handOverAllowedAt.`,
  );
}

/** Refuses the hand-over while SpiceDB still names a filler, even if its deletion was given up. */
async function assertNoFiller(tenantId: string): Promise<IResult<void, IRequestError>> {
  const fillers = await readRelationships(useSpiceDb(), {
    filter: { resourceType: "tenant", resourceId: tenantId, relation: "filler" },
    consistency: { kind: "full" },
  });
  if (!fillers.isOk) return err(spiceDbFailure(fillers.error));
  return fillers.value.length === 0
    ? ok(undefined)
    : conflict("The end of the filling is not applied; repeat the phase closing.");
}

/** The `409` of a phase that is not possible now. */
function conflict(detail: string): IResult<never, IRequestError> {
  return err({ code: "conflict", detail, source: { pointer: "/data/attributes/phase" } });
}
