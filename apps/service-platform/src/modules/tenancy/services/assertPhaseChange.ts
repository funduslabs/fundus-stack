import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { hasOpenRelationships } from "../../../repositories/hasOpenRelationships.ts";
import { HAND_OVER_DELAY_SECONDS } from "../constants/HAND_OVER_DELAY_SECONDS.ts";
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
  if (phase === "handed_over") {
    if (tenant.phase !== "closing") {
      return conflict(
        tenant.phase === "filling"
          ? "End the filling with the phase closing first."
          : "The demo is handed over already.",
      );
    }
    if (tenant.status !== "active") return conflict("Only an active demo can be handed over.");
    // Among them may be the deletion of the filler, queued with the phase closing.
    if (await hasOpenRelationships(transaction))
      return conflict("The end of the filling is not applied yet.");
    if (await isHandOverDue(transaction)) return ok(undefined);
    return conflict(
      `The demo can be handed over ${HAND_OVER_DELAY_SECONDS} seconds after its filling ended, see handOverAllowedAt.`,
    );
  }
  if (phase === tenant.phase) return ok(undefined);
  if (tenant.phase !== "filling") return conflict("The phases of a demo go only forward.");
  return tenant.status === "setting_up"
    ? conflict("The demo is still being set up; end its filling afterwards.")
    : ok(undefined);
}

/** The `409` of a phase that is not possible now. */
function conflict(detail: string): IResult<never, IRequestError> {
  return err({ code: "conflict", detail, source: { pointer: "/data/attributes/phase" } });
}
