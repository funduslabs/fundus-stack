import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthorizeOutcome } from "../interfaces/IAuthorizeOutcome.ts";
import type { IConsentOutcomeOfArgs } from "../interfaces/IConsentOutcomeOfArgs.ts";
import { insertPendingAuthorization } from "../repositories/insertPendingAuthorization.ts";
import { listConsentRows } from "../repositories/listConsentRows.ts";
import { consentsCover } from "./consentsCover.ts";
import { issueAuthorizationCode } from "./issueAuthorizationCode.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Issues a code when the remembered consents cover the draft (and the
 * request does not ask for consent), else records a pending authorization
 * for the consent screen; with `prompt=none` that is `consent_required`.
 *
 * @param context - The request.
 * @param input - The tenant, the grant asked for and the authorization request.
 * @returns What the browser gets, or why it failed.
 */
export async function consentOutcomeOf(
  context: IRequestContext,
  input: IConsentOutcomeOfArgs,
): Promise<IResult<IAuthorizeOutcome, IRequestError>> {
  const { draft, request } = input;
  return runTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction): Promise<IResult<IAuthorizeOutcome, IRequestError>> => {
      const consents = await listConsentRows(transaction, {
        userId: draft.userId,
        applicationId: draft.applicationId,
      });
      const isCovered = consentsCover(
        consents.map((row) => row.consent),
        { product: draft.product, claims: draft.claims },
      );
      if (isCovered && request.prompt !== "consent") {
        const code = await issueAuthorizationCode({ transaction, draft });
        return code.isOk ? ok({ kind: "code", code: code.value }) : code;
      }
      if (request.prompt === "none") return ok({ kind: "consent_required" });
      const pending = await insertPendingAuthorization(transaction, {
        ...draft,
        id: createUuidV7(),
        state: request.state ?? null,
        expiresAt: new Date(Date.now() + usePlatformConfig().durations.authorizationRequest),
      });
      return pending.isOk ? ok({ kind: "consent", authorizationId: pending.value.id }) : pending;
    },
  });
}
