import type { ISupportRequest } from "@fundusstack/module-sdk";
import { limitedSupportRequest } from "@fundusstack/module-sdk/host";
import { SUPPORT_PARAMETERS } from "../constants/SUPPORT_PARAMETERS.ts";
import { searchTextOf } from "./searchTextOf.ts";

/**
 * The request for help an address of the console opens
 * (`?support=open&supportSubject=…&supportMessage=…`). Anybody can write such
 * an address, so it only fills in the texts, cut at their limits; the
 * person sends the request.
 *
 * @param search The parsed parameters of the address.
 * @returns The request, or `undefined` for an address that opens no help.
 */
export function requestedSupportOf(search: Readonly<Record<string, unknown>>): ISupportRequest | undefined {
  if (search[SUPPORT_PARAMETERS.open] !== "open") return undefined;
  return limitedSupportRequest({
    subject: searchTextOf(search[SUPPORT_PARAMETERS.subject]),
    message: searchTextOf(search[SUPPORT_PARAMETERS.message]),
  });
}
