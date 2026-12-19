import { ok } from "node:assert/strict";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { fieldOf } from "./fieldOf.ts";
import { requireLastExchange } from "./requireLastExchange.ts";

/**
 * The ids of the resources in `data` of the last response, a collection
 * document, in order.
 *
 * @param world - The scenario's world, whose last exchange holds the response.
 * @returns The ids as strings; throws when the response is no collection document.
 */
export function listedIdsOf(world: IExchangeWorld): string[] {
  const data = fieldOf(requireLastExchange(world).response.json, "data");
  ok(Array.isArray(data), "The response is no collection document.");
  return data.map((resource: unknown) => String(fieldOf(resource, "id")));
}
