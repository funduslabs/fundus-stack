import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { isDeepStrictEqual } from "node:util";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { internalError } from "../../../services/internalError.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ILogo } from "../interfaces/ILogo.ts";
import type { IReplaceLogoArgs } from "../interfaces/IReplaceLogoArgs.ts";
import { findLogo } from "../repositories/findLogo.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { saveLogo } from "../repositories/saveLogo.ts";
import { toLogoResource } from "./toLogoResource.ts";

/**
 * Sets, changes or removes the logo in the transaction of the tenant, whose
 * lock keeps two changes apart, and emits `platform.organization.updated` when
 * that changed something.
 *
 * @param context - The request context, whose principal makes the change.
 * @param transaction - The transaction of the tenant.
 * @param input - The new logo and `If-Match`.
 * @returns The logo as stored, or `412` when somebody changed it meanwhile.
 */
export async function replaceLogo(
  context: IRequestContext,
  transaction: ITenantTransaction,
  { logo, ifMatch }: IReplaceLogoArgs,
): Promise<IResult<ILogo | undefined, IRequestError>> {
  if ((await lockTenant(transaction)) === undefined) {
    return err(internalError(`Tenant ${transaction.tenantId} vanished during the update.`));
  }
  const current = toLogoResource(transaction.tenantId, await findLogo(transaction));
  const matches = checkIfMatch({ ifMatch, currentEtag: computeEtag(current) });
  if (!matches.isOk) return matches;
  if (isDeepStrictEqual(toLogoResource(transaction.tenantId, logo), current)) return ok(logo);
  await saveLogo(transaction, logo);
  await emitEvent(transaction, {
    type: "platform.organization.updated",
    actor: principalActorOf(context),
    data: { organizationId: transaction.tenantId, changed: ["logo"] },
  });
  return ok(logo);
}
