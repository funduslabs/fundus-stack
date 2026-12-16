import { attempt, err, type IResult } from "@fundusstack/core";
import { deleteRelationships } from "../handlers/deleteRelationships.ts";
import { getDeletionConfirmation } from "../handlers/getDeletionConfirmation.ts";
import { getAuthorizedResources } from "../handlers/getAuthorizedResources.ts";
import { getJwks } from "../handlers/getJwks.ts";
import { getRelationships } from "../handlers/getRelationships.ts";
import { getSubjectResources } from "../handlers/getSubjectResources.ts";
import { postDeletionConfirmation } from "../handlers/postDeletionConfirmation.ts";
import { postEvaluations } from "../handlers/postEvaluations.ts";
import { postEvents } from "../handlers/postEvents.ts";
import { postRelationshipUpdates } from "../handlers/postRelationshipUpdates.ts";
import { postSubjectEvaluations } from "../handlers/postSubjectEvaluations.ts";
import { postToken } from "../handlers/postToken.ts";
import { proxyToProduct } from "../handlers/proxyToProduct.ts";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { sendError } from "./sendError.ts";

/** Base path of the platform API. */
const PLATFORM_API = "/api/platform/v1";

/** `/api/<slug>` and what follows it. */
const PROXY_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** The operations of the platform API the fake platform serves, by `<method> <path>`. */
const OPERATIONS: Readonly<Record<string, (input: FakeRequest) => Promise<IResult<void, FakeError>>>> = {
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
};

/**
 * Hands a request to its operation, or to the proxy for `/api/<slug>/…`
 * of the product; anything else is `404`. Errors become JSON:API error
 * documents; one that comes after the answer started breaks off the
 * connection, and one that was not a result is `500` `internal`.
 */
export async function routeFakeRequest(input: FakeRequest): Promise<void> {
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
function answer(input: FakeRequest): Promise<IResult<void, FakeError>> {
  const operation = OPERATIONS[`${input.request.method ?? "GET"} ${input.url.pathname}`];
  if (operation !== undefined) return operation(input);
  const match = PROXY_PATH.exec(input.url.pathname);
  if (match?.[1] === input.state.manifest.slug) return proxyToProduct({ ...input, path: match[2] ?? "/" });
  return Promise.resolve(
    err({ code: "not_found", detail: `The fake platform does not serve ${input.url.pathname}.` }),
  );
}
