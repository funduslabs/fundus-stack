import { randomBytes } from "node:crypto";
import { request as httpRequest } from "node:http";
import { checkPermission, spiceDbPermissionNameOf } from "@fundusstack/authz";
import { createUuidV7, FundusError } from "@fundusstack/core";
import { isNormalizedPath } from "@fundusstack/manifest";
import type { ProxyRequest } from "../interfaces/ProxyRequest.ts";
import { hasEnabledProduct } from "../mappers/hasEnabledProduct.ts";
import { mintProductJwt } from "../services/mintProductJwt.ts";
import { routePermissionOf } from "../services/routePermissionOf.ts";
import { unwrapSpiceDb } from "../services/unwrapSpiceDb.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/** Request headers the proxy does not pass on. */
const DROPPED_REQUEST_HEADERS = new Set([
  "host",
  "cookie",
  "authorization",
  "connection",
  "keep-alive",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "content-length",
  "traceparent",
  "x-request-id",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
]);

/**
 * The proxy for `/api/<slug>/…` (ADR G-0011 §6.6, ADR G-0012 §4): a path
 * not in normalized form as sent (`400`, ADR G-0016 §6.1.7), the
 * caller's proxy token (`401` without a known one), the organisation's
 * product enabled for the organisation (`404`, the answer for a product
 * that does not exist), `<slug>.use` and the
 * permission of the matching `apiRoutes` rule with the longest prefix (`403` `permission_missing`), then
 * the request goes to the product below the slug, over a new connection,
 * with a fresh product JWT as bearer token and its own trace context,
 * request id and forwarding headers, and the answer comes back as it is. A client that goes away
 * cancels the request to the product, or prevents it when it left during
 * the checks.
 */
export async function proxyToProduct(input: ProxyRequest): Promise<void> {
  const { state } = input;
  if (!isNormalizedPath((input.request.url ?? "/").split("?")[0] ?? "")) {
    throw new FundusError("invalid_request", "The path is not in normalized form.", { status: 400 });
  }
  const token = BEARER_PATTERN.exec(input.request.headers.authorization ?? "")?.[1];
  const issued = token === undefined ? undefined : state.tokens.get(token);
  const principal = issued === undefined ? undefined : state.principals.get(issued.principalId);
  if (issued === undefined || principal === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  if (!hasEnabledProduct(state.tenants.get(principal.tenantId))) {
    throw new FundusError("not_found", `No product is called ${state.manifest.slug}.`, { status: 404 });
  }
  const method = input.request.method ?? "GET";
  const needed = [
    `${state.manifest.slug}.use`,
    routePermissionOf({ manifest: state.manifest, method, path: input.path }),
  ];
  for (const permission of needed) {
    if (permission === undefined) continue;
    const allowed = unwrapSpiceDb(
      await checkPermission(state, {
        resource: { type: "tenant", id: principal.tenantId },
        permission: spiceDbPermissionNameOf(permission),
        subject: { type: principal.type, id: principal.id },
        consistency: { kind: "full" },
      }),
    );
    if (!allowed.allowed) {
      throw new FundusError("permission_missing", `Calling this needs the permission ${permission}.`, {
        status: 403,
      });
    }
  }
  if (state.productUrl === undefined) {
    throw new FundusError("product_unavailable", `${state.manifest.slug} has no URL yet.`, { status: 503 });
  }
  const jwt = await mintProductJwt(state, {
    principalId: principal.id,
    ...(issued.applicationId === undefined ? {} : { applicationId: issued.applicationId }),
  });
  if (input.response.destroyed || input.request.destroyed) return;
  const target = new URL(`${state.productUrl.replace(/\/+$/u, "")}${input.path}${input.url.search}`);
  const headers: Record<string, string | string[]> = {};
  for (const [name, value] of Object.entries(input.request.headers)) {
    if (value !== undefined && !DROPPED_REQUEST_HEADERS.has(name)) headers[name] = value;
  }
  headers["authorization"] = `Bearer ${jwt}`;
  headers["traceparent"] = `00-${randomBytes(16).toString("hex")}-${randomBytes(8).toString("hex")}-01`;
  headers["x-request-id"] = createUuidV7();
  headers["x-forwarded-for"] = input.request.socket.remoteAddress ?? "127.0.0.1";
  headers["x-forwarded-host"] = input.request.headers.host ?? "";
  headers["x-forwarded-proto"] = "http";
  await new Promise<void>((resolve, reject) => {
    // A connection of its own: a kept-alive one the product closes while it is reused fails the call.
    const outgoing = httpRequest(target, { method, headers, agent: false }, (incoming) => {
      input.response.writeHead(incoming.statusCode ?? 502, incoming.headers);
      incoming.pipe(input.response);
      incoming.on("end", resolve);
      incoming.on("error", reject);
    });
    outgoing.on("error", () => {
      reject(new FundusError("bad_gateway", `${state.manifest.slug} cannot be reached.`, { status: 502 }));
    });
    input.response.once("close", () => {
      if (!input.response.writableFinished) {
        outgoing.destroy();
        resolve();
      }
    });
    input.request.pipe(outgoing);
  });
}
