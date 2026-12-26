import { attempt, err, type IResult } from "@fundusstack/platform-sdk/core";
import { deleteRelationships } from "./deleteRelationships.ts";
import { deleteServiceAccount } from "./deleteServiceAccount.ts";
import { deleteServiceAccountCredential } from "./deleteServiceAccountCredential.ts";
import { getCertificateAuthority } from "./getCertificateAuthority.ts";
import { getDemoMode } from "./getDemoMode.ts";
import { getServiceAccount } from "./getServiceAccount.ts";
import { postServiceAccount } from "./postServiceAccount.ts";
import { postServiceAccountCredential } from "./postServiceAccountCredential.ts";
import { postServiceAccountPermissions } from "./postServiceAccountPermissions.ts";
import { getDeletionConfirmation } from "./getDeletionConfirmation.ts";
import { getAuthorizedResources } from "./getAuthorizedResources.ts";
import { getJwks } from "./getJwks.ts";
import { getRelationships } from "./getRelationships.ts";
import { getSubjectResources } from "./getSubjectResources.ts";
import { postDeletionConfirmation } from "./postDeletionConfirmation.ts";
import { postEvaluations } from "./postEvaluations.ts";
import { postEvents } from "./postEvents.ts";
import { postRelationshipUpdates } from "./postRelationshipUpdates.ts";
import { postSubjectEvaluations } from "./postSubjectEvaluations.ts";
import { postToken } from "./postToken.ts";
import { proxyToProduct } from "./proxyToProduct.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { sendError } from "./sendError.ts";

/** Base path of the platform API. */
const PLATFORM_API = "/api/platform/v1";

/** `/api/<slug>` and what follows it. */
const PROXY_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** The operations of the platform API the fake platform serves, by `<method> <path>`. */
function operations(): Readonly<Record<string, (input: IFakeRequest) => Promise<IResult<void, IFakeError>>>> {
  return {
    [`GET ${PLATFORM_API}/auth/oauth/jwks`]: getJwks,
    [`POST ${PLATFORM_API}/auth/oauth/token`]: postToken,
    [`POST ${PLATFORM_API}/authz/evaluations`]: postEvaluations,
    [`GET ${PLATFORM_API}/authz/resources`]: getAuthorizedResources,
    [`POST ${PLATFORM_API}/authz/subject-evaluations`]: postSubjectEvaluations,
    [`GET ${PLATFORM_API}/authz/subject-resources`]: getSubjectResources,
    [`GET ${PLATFORM_API}/authz/relationships`]: getRelationships,
    [`POST ${PLATFORM_API}/authz/relationship-updates`]: postRelationshipUpdates,
    [`DELETE ${PLATFORM_API}/authz/relationships`]: deleteRelationships,
    [`POST ${PLATFORM_API}/events`]: postEvents,
    [`POST ${PLATFORM_API}/deletion-confirmations`]: postDeletionConfirmation,
    [`GET ${PLATFORM_API}/deletion-confirmations/platform.tenant.purge_due`]: (input) =>
      getDeletionConfirmation(input, "platform.tenant.purge_due"),
    [`GET ${PLATFORM_API}/deletion-confirmations/platform.product.purge_due`]: (input) =>
      getDeletionConfirmation(input, "platform.product.purge_due"),
    [`POST ${PLATFORM_API}/organization/service-accounts`]: postServiceAccount,
    [`GET ${PLATFORM_API}/organization/certificate-authority`]: getCertificateAuthority,
    [`GET ${PLATFORM_API}/organization/demo-mode`]: getDemoMode,
  };
}

/** The operations of the platform API with ids in their path, by method and path pattern. */
function operationsWithIds(): readonly {
  readonly method: string;
  readonly path: RegExp;
  readonly operation: (input: IFakeRequest, ids: readonly string[]) => Promise<IResult<void, IFakeError>>;
}[] {
  const serviceAccount = `^${PLATFORM_API}/organization/service-accounts/([^/]+)`;
  return [
    {
      method: "GET",
      path: new RegExp(`${serviceAccount}$`, "u"),
      operation: (input, [id = ""]) => getServiceAccount(input, id),
    },
    {
      method: "DELETE",
      path: new RegExp(`${serviceAccount}$`, "u"),
      operation: (input, [id = ""]) => deleteServiceAccount(input, id),
    },
    {
      method: "POST",
      path: new RegExp(`${serviceAccount}/relationships/permissions$`, "u"),
      operation: (input, [id = ""]) => postServiceAccountPermissions(input, id),
    },
    {
      method: "POST",
      path: new RegExp(`${serviceAccount}/service-account-credentials$`, "u"),
      operation: (input, [id = ""]) => postServiceAccountCredential(input, id),
    },
    {
      method: "DELETE",
      path: new RegExp(`${serviceAccount}/service-account-credentials/([^/]+)$`, "u"),
      operation: (input, [serviceAccountId = "", id = ""]) =>
        deleteServiceAccountCredential(input, { serviceAccountId, id }),
    },
  ];
}

/**
 * Hands a request to its operation, or to the proxy for `/api/<slug>/…`
 * of the product; anything else is `404`. Errors become JSON:API error
 * documents; one that comes after the answer started breaks off the
 * connection, and one that was not a result is `500` `internal`.
 *
 * @param input - The incoming request, its parsed URL, the response to write and the fake platform's state.
 */
export async function routeFakeRequest(input: IFakeRequest): Promise<void> {
  const answered = await attempt(() => answer(input));
  const error = answered.isOk
    ? answered.value.isOk
      ? undefined
      : answered.value.error
    : { code: "internal" as const, detail: String(answered.error), cause: answered.error };
  if (error === undefined) return;
  if (input.response.headersSent) {
    input.response.destroy();
    return;
  }
  sendError(input.response, error);
}

/** Answers a request with its operation or the proxy. */
function answer(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const operation = operations()[`${input.request.method ?? "GET"} ${input.url.pathname}`];
  if (operation !== undefined) return operation(input);
  for (const { method, path, operation: withIds } of operationsWithIds()) {
    const ids = method === (input.request.method ?? "GET") ? path.exec(input.url.pathname) : null;
    if (ids !== null) return withIds(input, ids.slice(1).map(decodeURIComponent));
  }
  const match = PROXY_PATH.exec(input.url.pathname);
  if (match?.[1] === input.state.manifest.slug) return proxyToProduct({ ...input, path: match[2] ?? "/" });
  return Promise.resolve(
    err({ code: "not_found", detail: `The fake platform does not serve ${input.url.pathname}.` }),
  );
}
