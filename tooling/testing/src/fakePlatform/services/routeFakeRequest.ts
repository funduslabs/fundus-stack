import { FundusError } from "@funduslabs/core";
import { deleteRelationships } from "../handlers/deleteRelationships.ts";
import { getAuthorizedResources } from "../handlers/getAuthorizedResources.ts";
import { getJwks } from "../handlers/getJwks.ts";
import { getLicenses } from "../handlers/getLicenses.ts";
import { getRelationships } from "../handlers/getRelationships.ts";
import { patchRelationships } from "../handlers/patchRelationships.ts";
import { postEvaluations } from "../handlers/postEvaluations.ts";
import { postEvents } from "../handlers/postEvents.ts";
import { postToken } from "../handlers/postToken.ts";
import { proxyToProduct } from "../handlers/proxyToProduct.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { sendError } from "./sendError.ts";

/** Base path of the platform API. */
const PLATFORM_API = "/api/platform/v1";

/** `/api/<slug>` and what follows it. */
const PROXY_PATH = /^\/api\/([a-z][a-z0-9-]*)(\/.*)?$/u;

/** The operations of the platform API the fake platform serves, by `<method> <path>`. */
const OPERATIONS: Readonly<Record<string, (input: FakeRequest) => Promise<void>>> = {
  [`GET ${PLATFORM_API}/auth/oauth/jwks`]: getJwks,
  [`POST ${PLATFORM_API}/auth/oauth/token`]: postToken,
  [`POST ${PLATFORM_API}/authz/evaluations`]: postEvaluations,
  [`GET ${PLATFORM_API}/authz/resources`]: getAuthorizedResources,
  [`GET ${PLATFORM_API}/authz/relationships`]: getRelationships,
  [`PATCH ${PLATFORM_API}/authz/relationships`]: patchRelationships,
  [`DELETE ${PLATFORM_API}/authz/relationships`]: deleteRelationships,
  [`POST ${PLATFORM_API}/events`]: postEvents,
  [`GET ${PLATFORM_API}/organization/licenses`]: getLicenses,
};

/**
 * Hands a request to its operation, or to the proxy for `/api/<slug>/…`
 * of the product; anything else is `404`. Errors become JSON:API error
 * documents.
 */
export async function routeFakeRequest(input: FakeRequest): Promise<void> {
  try {
    const operation = OPERATIONS[`${input.request.method ?? "GET"} ${input.url.pathname}`];
    if (operation !== undefined) {
      await operation(input);
      return;
    }
    const match = PROXY_PATH.exec(input.url.pathname);
    if (match?.[1] === input.state.manifest.id) {
      await proxyToProduct({ ...input, path: match[2] ?? "/" });
      return;
    }
    throw new FundusError("not_found", `The fake platform does not serve ${input.url.pathname}.`, {
      status: 404,
    });
  } catch (error) {
    if (input.response.headersSent) {
      input.response.destroy();
      return;
    }
    // The authorisation API answers its errors as plain JSON, like its documents (G-0012 §6).
    sendError(input.response, error, {
      contentType: input.url.pathname.startsWith(`${PLATFORM_API}/authz/`) ? "application/json" : undefined,
    });
  }
}
