import type { H3Event } from "nitro";
import { HTTP_OPERATIONS_KEY } from "../constants/HTTP_OPERATIONS_KEY.ts";
import type { IHttpOperations } from "../interfaces/IHttpOperations.ts";

/**
 * Reads what the HTTP layer runs of the modules, which the Nitro plugin, the
 * entry point that combines the modules (07 Code style § 7.8 (5)), puts on
 * every request event.
 *
 * @param event - The request event.
 * @returns The operations of the modules, or `undefined` before the plugin put them on the event.
 */
export function readHttpOperations(event: H3Event): IHttpOperations | undefined {
  return event.context[HTTP_OPERATIONS_KEY];
}
