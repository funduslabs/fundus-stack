import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { databaseClock } from "../../../repositories/databaseClock.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ITenantChanges } from "../interfaces/ITenantChanges.ts";
import type { IUpdateDemoTenantArgs } from "../interfaces/IUpdateDemoTenantArgs.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { applyTenantChanges } from "./applyTenantChanges.ts";
import { assertDemoChange } from "./assertDemoChange.ts";
import { assertDemoDocument } from "./assertDemoDocument.ts";
import { assertPhaseChange } from "./assertPhaseChange.ts";
import { handOverDemo } from "./handOverDemo.ts";
import { repeatHandOver } from "./repeatHandOver.ts";
import { tenantChangesOf } from "./tenantChangesOf.ts";
import { toDemoTenantResource } from "./toDemoTenantResource.ts";
import { viewOfTenant } from "./viewOfTenant.ts";

/** `reason` of everything the end of the filling ends. */
const CLOSING_REASON = "demo_filling_ended";

/** What a new phase changes in the row besides the phase. */
const PHASE_COLUMNS: Readonly<Record<NonNullable<ITenantChanges["phase"]>, () => ITenantChanges>> = {
  closing: () => ({ closedAt: databaseClock() }),
  handed_over: () => ({ exampleOwnerId: null, handedOverAt: databaseClock() }),
} as const;

/**
 * Changes a demo for the service that manages the demos: its status by the
 * rules for operators (`assertStatusChange`), its end date, or its phase.
 * `closing` ends the filling: it ends every credential and token of the demo,
 * and the service can act in nobody's name any more, in SpiceDB before this
 * answers. `handed_over` hands the demo over (`handOverDemo`), no sooner than
 * 30 seconds later. Either is `503` `relationships_not_applied` when the change
 * is stored but SpiceDB does not have it yet; repeating it applies what is left
 * (`repeatHandOver` for the same owner).
 *
 * The demo mark is read in the transaction that makes the change, with the
 * row locked: a tenant without it is `404` like a missing one, and nothing
 * changes. A phase that is not next, or too early, is `409`
 * (`assertPhaseChange`), a stale `If-Match` `412`, attributes that do not fit
 * together `422` (`assertDemoDocument`).
 *
 * @param context - The request context.
 * @param input - The demo, the document, `If-Match` and the steps of the other modules.
 * @returns The demo as it is now, or why the change is refused.
 */
export async function updateDemoTenant(
  context: IRequestContext,
  input: IUpdateDemoTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const { tenantId, document } = input;
  const sameId = checkDocumentId({ documentId: document.data.id, resourceId: tenantId });
  if (!sameId.isOk) return sameId;
  const complete = assertDemoDocument(document.data.attributes);
  if (!complete.isOk) return complete;
  const changed = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => changeDemo(context, transaction, input),
  });
  if (!changed.isOk || document.data.attributes.phase === undefined) return changed;
  const { isApplied } = await applyQueuedRelationships(context, { tenantId });
  return isApplied || changed.value.phase === "filling" ? changed : err(notAppliedError());
}

/** The `503` of a phase that is stored, while SpiceDB does not have its relationships yet. */
function notAppliedError(): IRequestError {
  return {
    code: "relationships_not_applied",
    detail: "The phase is stored, but its access rights are not applied yet; repeat the request.",
  };
}

/** In the transaction of the demo: checks the mark, the version and the change, and applies it. */
async function changeDemo(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateDemoTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const current = await lockTenant(transaction);
  if (current?.isDemo !== true) return err({ code: "not_found", detail: "The tenant does not exist." });
  const view = await viewOfTenant(transaction, current);
  const currentEtag = computeEtag(toDemoTenantResource(view));
  const matches = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  if (!matches.isOk) return matches;
  const changes = await demoChangesOf(context, { transaction, current, input });
  if (!changes.isOk) return changes;
  const { phase } = changes.value;
  if (Object.keys(changes.value).length === 0) return ok(view);
  const updated = await applyTenantChanges(transaction, {
    actor: principalActorOf(context),
    current,
    changes: changes.value,
    columns: phase === undefined ? {} : PHASE_COLUMNS[phase](),
  });
  if (!updated.isOk || phase === undefined) return updated;
  const entered = await enterPhase(context, transaction, { ...input, phase });
  return entered.isOk ? updated : entered;
}

/** What the attributes change in the locked demo, only where the value differs, or why it is refused. */
async function demoChangesOf(
  context: IRequestContext,
  demo: {
    readonly transaction: ITenantTransaction;
    readonly current: ITenant;
    readonly input: IUpdateDemoTenantArgs;
  },
): Promise<IResult<ITenantChanges, IRequestError>> {
  const { transaction, current, input } = demo;
  const { phase, status, expiresAt, owner } = input.document.data.attributes;
  const shared = {
    ...(status === undefined ? {} : { status }),
    ...(expiresAt === undefined ? {} : { expiresAt }),
  };
  const date = assertDemoChange(current, shared);
  if (!date.isOk) return date;
  const changes = tenantChangesOf(current, shared);
  if (phase === undefined) return ok(changes);
  if (phase === "handed_over") {
    const { operations } = input;
    const repeated = await repeatHandOver(context, current, { transaction, owner, operations });
    if (!repeated.isOk) return repeated;
    if (repeated.value) return ok(changes);
  }
  const entered = await phaseChangesOf(transaction, current, phase);
  return entered.isOk ? ok({ ...changes, ...entered.value }) : entered;
}

/** The change of the phase, none when the demo is in it already, or why it is refused; `closing` deletes the filler. */
async function phaseChangesOf(
  transaction: ITenantTransaction,
  current: ITenant,
  phase: ITenant["phase"],
): Promise<IResult<Pick<ITenantChanges, "phase">, IRequestError>> {
  const possible = await assertPhaseChange(transaction, current, phase);
  if (!possible.isOk) return possible;
  // Also when `closing` is repeated: an earlier deletion may have been given up.
  if (phase === "closing") await queueFillerDeletion(transaction);
  return ok(phase === "filling" || phase === current.phase ? {} : { phase });
}

/** What a new phase does besides the row: `closing` ends all access (the deletion of the filler is queued with the change), `handed_over` hands the demo over. */
async function enterPhase(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateDemoTenantArgs & { readonly phase: NonNullable<ITenantChanges["phase"]> },
): Promise<IResult<void, IRequestError>> {
  const { owner } = input.document.data.attributes;
  const { operations } = input;
  const actor = principalActorOf(context);
  if (input.phase === "closing") {
    return operations.identity.endTenantAccess(transaction, { actor, reason: CLOSING_REASON });
  }
  if (owner === undefined) return err(internalError("A demo is handed over without an owner."));
  const handedOver = await handOverDemo(context, { transaction, owner, actor, operations });
  if (!handedOver.isOk) return handedOver;
  await reserveQueuedRelationships(transaction);
  return ok(undefined);
}

/** Queues the deletion of every filler of the demo, for the request to apply before it answers. */
async function queueFillerDeletion(transaction: ITenantTransaction): Promise<void> {
  await enqueueRelationshipDelete(transaction, {
    filter: { resourceType: "tenant", resourceId: transaction.tenantId, relation: "filler" },
  });
  await reserveQueuedRelationships(transaction);
}
