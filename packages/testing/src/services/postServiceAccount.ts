import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakePrincipal } from "../interfaces/IFakePrincipal.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import type { IFakeServiceAccount } from "../interfaces/IFakeServiceAccount.ts";
import { authorizeCaller } from "./authorizeCaller.ts";
import { fakeTenantRelationships } from "./fakeTenantRelationships.ts";
import { issueFakeToken } from "./issueFakeToken.ts";
import { readServiceAccountDraft } from "./readServiceAccountDraft.ts";
import { sendJson } from "./sendJson.ts";
import { serviceAccountEtagOf } from "./serviceAccountEtagOf.ts";
import { serviceAccountResourceOf } from "./serviceAccountResourceOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { touchRelationships } from "./touchRelationships.ts";

/**
 * `POST /api/platform/v1/organization/service-accounts`: creates a service
 * account of the caller's organisation, which holds no permission until it is
 * given some. Needs `platform.manage_service_accounts` (`403`); the owner must
 * be a user of the organisation (`422`) and the name unique in it (`409`
 * `name_taken`). Answers `201` with the account and its `ETag`.
 *
 * @param input - The request with its `ServiceAccountsCreateDocument`.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function postServiceAccount(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const { state } = input;
  const caller = await authorizeCaller(input, "platform_manage_service_accounts");
  if (!caller.isOk) return caller;
  const { tenantId } = caller.value;
  const draft = await readServiceAccountDraft(input, tenantId);
  if (!draft.isOk) return draft;
  const id = createUuidV7();
  const principal: IFakePrincipal = {
    id,
    type: "service_account",
    tenantId,
    token: issueFakeToken(state, { principalId: id }),
  };
  const written = await touchRelationships(state, fakeTenantRelationships(principal));
  if (!written.isOk) return err(spiceDbFailure(written.error));
  const serviceAccount: IFakeServiceAccount = {
    id,
    tenantId,
    ...draft.value,
    createdAt: new Date().toISOString(),
    permissions: new Set(),
    credentials: new Map(),
  };
  state.principals.set(id, principal);
  state.serviceAccounts.set(id, serviceAccount);
  sendJson(input.response, {
    status: 201,
    headers: { etag: serviceAccountEtagOf(serviceAccount) },
    body: { data: serviceAccountResourceOf(serviceAccount) },
  });
  return ok(undefined);
}
