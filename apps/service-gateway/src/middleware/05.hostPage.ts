import { isNormalizedPath } from "@fundusstack/manifest";
import { readRequestFields, toHttpError } from "@fundusstack/server";
import { defineMiddleware } from "nitro";
import { rawPathOf } from "../forwarding/rawPathOf.ts";
import { RESERVED_PATH } from "../modules/hostPage/constants/RESERVED_PATH.ts";
import { serveHostPage } from "../modules/hostPage/services/serveHostPage.ts";
import { readApplicationContext } from "../readApplicationContext.ts";
import { recordAccessTarget } from "../accessLog/recordAccessTarget.ts";

/**
 * The host page: with `appPlatformUrl`, answers every `GET` and `HEAD` in
 * normalized form at the address of an active tenant outside the API, the
 * module files and the services' own paths with the host page or a file of
 * the host (see `serveHostPage`). Every other request goes on to the
 * forwarding, which answers it, the host's paths on any other address with
 * `404` and at a suspended tenant's address with `403`.
 */
export default defineMiddleware(async (event, next) => {
  const application = readApplicationContext(event);
  const { appPlatformUrl } = application.config;
  const method = event.req.method;
  const rawPath = rawPathOf(event);
  if (appPlatformUrl === undefined || (method !== "GET" && method !== "HEAD")) return next();
  if (RESERVED_PATH.test(event.url.pathname) || !isNormalizedPath(rawPath)) return next();
  const fields = readRequestFields(event);
  if (!fields.isOk) throw toHttpError(fields.error);
  const address = await application.addressBook.addressOf(fields.value);
  if (address?.address !== "tenant" || address.isSuspended) return next();
  recordAccessTarget(event, { tenantId: address.tenantId });
  const answer = await serveHostPage({ application, fields: fields.value, rawPath, appPlatformUrl });
  if (!answer.isOk) throw toHttpError(answer.error);
  return answer.value;
});
