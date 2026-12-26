import { attempt } from "@fundusstack/platform-sdk/core";
import { readRequestFields, toHttpError } from "@fundusstack/server-sdk/http";
import { defineMiddleware } from "nitro";
import { useAddressBook } from "../clients/useAddressBook.ts";
import { OWN_PATHS } from "../forwarding/OWN_PATHS.ts";
import { rawPathOf } from "../forwarding/rawPathOf.ts";
import { useServiceHosts } from "../clients/useServiceHosts.ts";
import { refuseAtServiceAddress } from "../modules/serviceAddress/services/refuseAtServiceAddress.ts";
import { serveServiceAddress } from "../modules/serviceAddress/services/serveServiceAddress.ts";

/**
 * The addresses of single services: answers every request that came to one
 * (see `serveServiceAddress`), so nothing after it, neither the module proxy,
 * the host page, the forwarding nor the gateway's own `/health/*` and
 * `/version`, ever serves such an address, also not while the platform cannot
 * say which service it leads to (`502`). Every other request goes on without
 * waiting for anything (`useServiceHosts`).
 */
export default defineMiddleware(async (event, next) => {
  const read = readRequestFields(event);
  if (!read.isOk) throw toHttpError(read.error);
  const fields = read.value;
  if (!useServiceHosts().has(fields.url.host.toLowerCase())) return next();
  const found = await attempt(() => useAddressBook().addressOf(fields));
  const address = found.isOk ? found.value : undefined;
  if (address?.address === "service") {
    const answer = await serveServiceAddress({ event, fields, rawPath: rawPathOf(event), address });
    if (!answer.isOk) throw toHttpError(answer.error);
    return answer.value;
  }
  if (!found.isOk && !OWN_PATHS.includes(event.url.pathname)) throw found.error;
  const service = fields.url.host.toLowerCase();
  throw toHttpError(await refuseAtServiceAddress({ event, fields, service, isOfService: false }));
});
