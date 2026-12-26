import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { attempt } from "../../core/services/attempt.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { createPlatformClient } from "./createPlatformClient.ts";
import { platformError } from "../errors/platformError.ts";
import type { IHandleDeletionEventArgs } from "../interfaces/IHandleDeletionEventArgs.ts";
import type { IDeletionOutcome } from "../interfaces/IDeletionOutcome.ts";
import type { IPlatformClient } from "../interfaces/IPlatformClient.ts";

/**
 * Handles the events after which a service deletes data for good, and
 * confirms them to the platform, which deletes nothing of its own before every
 * service concerned has confirmed.
 *
 * - `platform.tenant.purge_due`: deletes the tenant's data, then confirms. It
 *   cannot be cancelled and tenant ids are never used again, so it deletes
 *   even when the platform no longer knows the tenant.
 * - `platform.product.purge_due` naming this service: asks the platform
 *   first whether that deletion still runs, and only then deletes and
 *   confirms. A delivery that comes late or a second time, when the product may
 *   be enabled again and hold new data, deletes nothing.
 *
 * `404` and `invalid_target` mean that the platform waits for nothing any
 * more. A failure is returned: answer the delivery with an error then, so the
 * platform delivers it again. The platform also repeats the event every 24
 * hours until it has the confirmation.
 *
 * @param input - The verified event, the service and how it deletes.
 * @returns What was done, or why it failed.
 */
export async function handleDeletionEvent(
  input: IHandleDeletionEventArgs,
): Promise<IResult<IDeletionOutcome, IApiError>> {
  const { event, serviceSlug } = input;
  if (event.type === "platform.tenant.purge_due") return handleTenantPurge(input, clientOf(input));
  if (event.type !== "platform.product.purge_due") return ok("ignored");
  // Subscribers of product events get those of every product.
  if (productIdOf(event.data) !== serviceSlug) return ok("ignored");
  return handleProductPurge(input, clientOf(input));
}

/** The client of the event's tenant with the service's own credential. */
function clientOf(input: IHandleDeletionEventArgs): IPlatformClient {
  return createPlatformClient({
    platformUrl: input.platformUrl,
    ...(input.demoPlatformUrl === undefined ? {} : { demoPlatformUrl: input.demoPlatformUrl }),
    transport: input.credentials.forTenant(input.event.tenantId),
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
  });
}

/** Deletes and confirms the data of a tenant that is being deleted. */
async function handleTenantPurge(
  input: IHandleDeletionEventArgs,
  platform: IPlatformClient,
): Promise<IResult<IDeletionOutcome, IApiError>> {
  const deleted = await deleteDataOf(input);
  if (!deleted.isOk) return deleted;
  const confirmed = await platform.deletionConfirmations.confirm("platform.tenant.purge_due");
  if (confirmed.isOk) return ok("confirmed");
  return isGone(confirmed.error) ? ok("alreadyDone") : confirmed;
}

/** Deletes and confirms the data of this product in a tenant, while the platform waits for it. */
async function handleProductPurge(
  input: IHandleDeletionEventArgs,
  platform: IPlatformClient,
): Promise<IResult<IDeletionOutcome, IApiError>> {
  const pending = await platform.deletionConfirmations.get("platform.product.purge_due");
  if (!pending.isOk) return isGone(pending.error) ? ok("notPending") : pending;
  if (pending.value.confirmedAt !== null) return ok("alreadyDone");
  const deleted = await deleteDataOf(input);
  if (!deleted.isOk) return deleted;
  const confirmed = await platform.deletionConfirmations.confirm("platform.product.purge_due");
  if (confirmed.isOk) return ok("confirmed");
  // `409`: another run confirmed and the platform finished in between.
  return confirmed.error.status === 409 || isGone(confirmed.error) ? ok("alreadyDone") : confirmed;
}

/** Runs the service's deletion; what it returns or throws as failure becomes the error. */
async function deleteDataOf(input: IHandleDeletionEventArgs): Promise<IResult<void, IApiError>> {
  const run = await attempt(() => input.deleteData(input.event.tenantId));
  const outcome = run.isOk ? run.value : run;
  if (outcome.isOk) return ok(undefined);
  return err({
    ...platformError("internal", `The data of tenant ${input.event.tenantId} could not be deleted.`),
    cause: outcome.error,
  });
}

/** Whether an error says that the platform waits for nothing: no such tenant, or no token for it. */
function isGone(error: IApiError): boolean {
  return error.status === 404 || error.errors.some(({ code }) => code === "invalid_target");
}

/** `data.productId` of a product event, `undefined` when it has none. */
function productIdOf(data: unknown): unknown {
  return typeof data === "object" && data !== null && "productId" in data ? data.productId : undefined;
}
