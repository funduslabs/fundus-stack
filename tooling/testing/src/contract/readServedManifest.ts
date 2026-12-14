import { ok } from "node:assert/strict";
import type { ExchangeWorld } from "../interfaces/ExchangeWorld.ts";
import { contractStateOf } from "./contractStateOf.ts";
import type { ContractStepsInput } from "./interfaces/ContractStepsInput.ts";
import { sendContractRequest } from "./sendContractRequest.ts";

/**
 * The manifest the product serves, read once per scenario: from the
 * `manifest` option, or else from `GET /.well-known/fundus-manifest`, which must
 * answer `200` with JSON.
 */
export async function readServedManifest(
  world: ExchangeWorld,
  options: ContractStepsInput,
): Promise<unknown> {
  const state = contractStateOf(world);
  if (state.manifest !== undefined) return state.manifest;
  if (options.manifest !== undefined) {
    state.manifest = await options.manifest(world);
    return state.manifest;
  }
  const { response } = await sendContractRequest({
    world,
    options,
    method: "GET",
    host: options.service(world).host,
    path: "/.well-known/fundus-manifest",
  });
  ok(response.status === 200, `GET /.well-known/fundus-manifest answered ${response.status}.`);
  ok(response.json !== undefined, "GET /.well-known/fundus-manifest did not answer JSON.");
  state.manifest = response.json;
  return state.manifest;
}
