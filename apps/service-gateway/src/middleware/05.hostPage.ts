import { isNormalizedPath } from "@fundusstack/platform-sdk/manifest";
import { readRequestFields, toHttpError } from "@fundusstack/server-sdk/http";
import { defineMiddleware } from "nitro";
import { rawPathOf } from "../forwarding/rawPathOf.ts";
import { RESERVED_PATH } from "../modules/hostPage/constants/RESERVED_PATH.ts";
import { serveHostPage } from "../modules/hostPage/services/serveHostPage.ts";
import { suspendedAnswer } from "../addressing/suspendedAnswer.ts";
import { recordAccessTarget } from "../accessLog/recordAccessTarget.ts";
import { useAddressBook } from "../clients/useAddressBook.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";

/**
 * The host page: answers every `GET` and `HEAD` in
 * normalized form at the address of an active tenant outside the API, the
 * module files and the services' own paths with the host page or a file of
 * the host (see `serveHostPage`). Every other request goes on to the
 * forwarding, which answers it, the host's paths on any other address with
 * `404` and at a suspended tenant's address with `403`. A demo that is being
 * deleted is not suspended, as its services still confirm the deletion: in
 * place of the host page people get the page of an ended demo there.
 */
export default defineMiddleware(async (event, next) => {
  const { appPlatformUrl } = useGatewayConfig();
  const method = event.req.method;
  const rawPath = rawPathOf(event);
  if (method !== "GET" && method !== "HEAD") return next();
  if (RESERVED_PATH.test(event.url.pathname) || !isNormalizedPath(rawPath)) return next();
  const fields = readRequestFields(event);
  if (!fields.isOk) throw toHttpError(fields.error);
  const address = await useAddressBook().addressOf(fields.value);
  if (address?.address !== "tenant" || address.isSuspended) return next();
  recordAccessTarget(event, { tenantId: address.tenantId });
  const { endedDemo } = address;
  if (endedDemo !== undefined) return suspendedAnswer({ method, path: event.url.pathname, endedDemo });
  return hostPageOf({ fields: fields.value, rawPath, appPlatformUrl });
});

/** The host page or a file of the host; throws the error answer when there is none. */
async function hostPageOf(input: Parameters<typeof serveHostPage>[0]): Promise<Response> {
  const answer = await serveHostPage(input);
  if (!answer.isOk) throw toHttpError(answer.error);
  return answer.value;
}
