import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { countMail } from "../../../services/countMail.ts";
import { demoMailBudgetsOf } from "../../../services/demoMailBudgetsOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";

/**
 * Counts an invitation or a welcome mail that somebody of the organization
 * sends, before it is queued: `rateLimits.invitationsPerDay` for the tenant,
 * and in a demo also the limits of the demos (`demoMailBudgetsOf`). The
 * service that fills a demo has no limit.
 *
 * @param context - The context of the request.
 * @returns Nothing, or the `429` with `Retry-After`.
 */
export async function countInvitationMail(context: IRequestContext): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  if (tenant.value.phase !== "handed_over") return ok(undefined);
  const limit = usePlatformConfig().rateLimits.invitationsPerDay;
  const invitations =
    limit === undefined ? [] : [{ key: `fundus:mails:invitations:${tenant.value.id}`, limit }];
  const budgets = [...invitations, ...demoMailBudgetsOf(tenant.value)];
  if (budgets.length === 0) return ok(undefined);
  const { count, waitMs } = await countMail(createUuidV7(), budgets);
  if (count > 0) return ok(undefined);
  return err({
    code: "mail_limit_reached",
    detail: "No more invitations can be sent in these 24 hours; try again later.",
    headers: { "retry-after": String(Math.max(1, Math.ceil(waitMs / 1000))) },
  });
}
