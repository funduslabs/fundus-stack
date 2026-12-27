import { readRequestFields } from "@fundusstack/server-sdk/http";
import type { H3Event, Middleware } from "nitro/h3";
import { OWN_PATHS } from "../forwarding/OWN_PATHS.ts";
import { fallbackPathOf } from "./fallbackPathOf.ts";
import { readAccessTarget } from "./readAccessTarget.ts";
import { usePathTemplates } from "../clients/usePathTemplates.ts";

/**
 * The access log of the installation (policy § 10.4 (1)): one entry for
 * every request the gateway handles, but its own `/health/*` and
 * `/version`, with method, path template (§ 10.6 (2)), status, duration
 * and `tenantId` when it is known, and never `sub`, `act`, the client's
 * address, the query or the user agent. The path is the template of the
 * OpenAPI document of the service that serves the request, or the
 * fallback of `fallbackPathOf` when it has none. The middleware of
 * `createErrorMiddleware` comes after it, so an error reaches it as the
 * error response. The entry is written once the template is known, without
 * holding the answer back.
 *
 * @param event - The request to log.
 * @param next - Handles the request with the middleware after this one.
 * @returns The answer of `next`, unchanged.
 */
export const accessLogMiddleware: Middleware = async (event, next) => {
  const result = await next();
  const target = readAccessTarget(event);
  // At the address of a service these paths are not the gateway's own but `404`, with a recorded fallback.
  if (OWN_PATHS.includes(event.url.pathname) && target.fallback === undefined) return result;
  const fields = readRequestFields(event);
  if (!fields.isOk) return result;
  const status = result instanceof Response ? result.status : (event.res.status ?? 200);
  const durationMs = Date.now() - fields.value.receivedAt;
  const { tenantId } = target;
  void pathOf(event).then((path) =>
    fields.value.accessLogger.info("request", {
      method: event.req.method,
      path,
      status,
      durationMs,
      ...(tenantId === undefined ? {} : { tenantId }),
    }),
  );
  return result;
};

/** The path template of the request, or its fallback. */
async function pathOf(event: H3Event): Promise<string> {
  const path = event.url.pathname;
  const target = readAccessTarget(event);
  const template =
    target.documentUrl === undefined
      ? undefined
      : await usePathTemplates().templateOf({
          documentUrl: target.documentUrl,
          path,
        });
  return template ?? target.fallback ?? fallbackPathOf(path);
}
