import { randomBytes } from "node:crypto";
import { request as httpRequest } from "node:http";
import { checkPermission, spiceDbPermissionNameOf } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import { isNormalizedPath } from "@fundusstack/manifest";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IProxyRequest } from "../interfaces/IProxyRequest.ts";
import { hasEnabledProduct } from "./hasEnabledProduct.ts";
import { mintProductJwt } from "./mintProductJwt.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/** Request headers the proxy does not pass on. */
const DROPPED_REQUEST_HEADERS: readonly string[] = [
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
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
] as const;

/**
 * The proxy for `/api/<slug>/…`: a path
 * not in normalized form as sent (`400`), the
 * caller's proxy token (`401` without a known one), the organisation's
 * product enabled for the organisation (`404`, the answer for a product
 * that does not exist) and `<slug>.use` (`403` `permission_missing`; any
 * finer permission the product checks itself), then
 * the request goes to the product below the slug, over a new connection,
 * with a fresh product JWT as bearer token and its own trace context
 * and forwarding headers, and the answer comes back as it is. A client that goes away
 * cancels the request to the product, or prevents it when it left during
 * the checks.
 *
 * @param input - The client's request, the path below the slug, the response to write and the fake platform's state.
 * @returns Nothing once the product's answer is passed on, or the error to answer (`400`, `401`, `403`, `404`, `502`).
 */
export async function proxyToProduct(input: IProxyRequest): Promise<IResult<void, IFakeError>> {
  const { state } = input;
  if (!isNormalizedPath((input.request.url ?? "/").split("?")[0] ?? "")) {
    return err({ code: "invalid_request", detail: "The path is not in normalized form." });
  }
  const token = BEARER_PATTERN.exec(input.request.headers.authorization ?? "")?.[1];
  const issued = token === undefined ? undefined : state.tokens.get(token);
  const principal = issued === undefined ? undefined : state.principals.get(issued.principalId);
  if (issued === undefined || principal === undefined) {
    return err({ code: "unauthenticated", detail: "A valid credential is required." });
  }
  if (!hasEnabledProduct(state.tenants.get(principal.tenantId))) {
    return err({ code: "not_found", detail: `No product is called ${state.manifest.slug}.` });
  }
  const method = input.request.method ?? "GET";
  const permission = `${state.manifest.slug}.use`;
  const allowed = await checkPermission(state, {
    resource: { type: "tenant", id: principal.tenantId },
    permission: spiceDbPermissionNameOf(permission),
    subject: { type: principal.type, id: principal.id },
    consistency: { kind: "full" },
  });
  if (!allowed.isOk) return err(spiceDbFailure(allowed.error));
  if (!allowed.value.isAllowed) {
    return err({ code: "permission_missing", detail: `Calling this needs the permission ${permission}.` });
  }
  const productUrl = state.productUrl();
  if (productUrl === undefined) {
    return err({ code: "product_unavailable", detail: `${state.manifest.slug} has no URL yet.` });
  }
  const jwt = await mintProductJwt(state, {
    principalId: principal.id,
    ...(issued.applicationId === undefined ? {} : { applicationId: issued.applicationId }),
  });
  if (!jwt.isOk) return jwt;
  if (input.response.destroyed || input.request.destroyed) return ok(undefined);
  const target = new URL(`${productUrl.replace(/\/+$/u, "")}${input.path}${input.url.search}`);
  const headers: Record<string, string | string[]> = {};
  for (const [name, value] of Object.entries(input.request.headers)) {
    if (value !== undefined && !DROPPED_REQUEST_HEADERS.includes(name)) headers[name] = value;
  }
  headers["authorization"] = `Bearer ${jwt.value}`;
  headers["traceparent"] = `00-${randomBytes(16).toString("hex")}-${randomBytes(8).toString("hex")}-01`;
  headers["x-forwarded-for"] = input.request.socket.remoteAddress ?? "127.0.0.1";
  headers["x-forwarded-host"] = input.request.headers.host ?? "";
  headers["x-forwarded-proto"] = "http";
  return new Promise<IResult<void, IFakeError>>((resolve) => {
    // A connection of its own: a kept-alive one the product closes while it is reused fails the call.
    const outgoing = httpRequest(target, { method, headers, agent: false }, (incoming) => {
      input.response.writeHead(incoming.statusCode ?? 502, incoming.headers);
      incoming.pipe(input.response);
      incoming.on("end", () => resolve(ok(undefined)));
      incoming.on("error", (error) =>
        resolve(
          err({ code: "bad_gateway", detail: `${state.manifest.slug} broke off its answer.`, cause: error }),
        ),
      );
    });
    outgoing.on("error", (error) => {
      resolve(
        err({ code: "bad_gateway", detail: `${state.manifest.slug} cannot be reached.`, cause: error }),
      );
    });
    input.response.once("close", () => {
      if (!input.response.writableFinished) {
        outgoing.destroy();
        resolve(ok(undefined));
      }
    });
    input.request.pipe(outgoing);
  });
}
