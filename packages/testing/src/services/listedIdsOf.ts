import { ok } from "node:assert/strict";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { requireLastExchange } from "./requireLastExchange.ts";

/**
 * The ids of the resources in `data` of the last response, a collection
 * document, in order.
 */
export function listedIdsOf(world: IExchangeWorld): string[] {
  const data = (requireLastExchange(world).response.json as { readonly data?: unknown } | undefined)?.data;
  ok(Array.isArray(data), "The response is no collection document.");
  return data.map((resource) => String((resource as { readonly id?: unknown }).id));
}
