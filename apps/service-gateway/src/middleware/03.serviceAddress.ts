import { readRequestFields, toHttpError } from "@fundusstack/server";
import { defineMiddleware } from "nitro";
import { rawPathOf } from "../forwarding/rawPathOf.ts";
import { requestedServiceAddress } from "../modules/serviceAddress/services/requestedServiceAddress.ts";
import { serveServiceAddress } from "../modules/serviceAddress/services/serveServiceAddress.ts";

/**
 * The addresses of single services: answers every request that came to one
 * (see `serveServiceAddress`), so nothing after it, neither the module proxy,
 * the host page, the forwarding nor the gateway's own routes, ever serves
 * such an address. Every other request goes on.
 */
export default defineMiddleware(async (event, next) => {
  const fields = readRequestFields(event);
  if (!fields.isOk) throw toHttpError(fields.error);
  const address = await requestedServiceAddress({ fields: fields.value, path: event.url.pathname });
  if (address === undefined) return next();
  const answer = await serveServiceAddress({
    event,
    fields: fields.value,
    rawPath: rawPathOf(event),
    address,
  });
  if (!answer.isOk) throw toHttpError(answer.error);
  return answer.value;
});
