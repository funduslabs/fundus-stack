import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { ExchangeWorld } from "../interfaces/ExchangeWorld.ts";
import { contractStateOf } from "./contractStateOf.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { sendContractRequest } from "./sendContractRequest.ts";

/**
 * The manifest the product serves, read once per scenario: from the
 * `manifest` option, or else from `GET /.well-known/fundus-manifest`, which must
 * answer `200` with JSON (`bad_gateway` otherwise).
 */
export async function readServedManifest(
  world: ExchangeWorld,
  options: ContractStepsInput,
): Promise<IResult<unknown, IError<"bad_gateway" | "invalid_config" | "not_found">>> {
  const state = contractStateOf(world);
  if (state.manifest !== undefined) return ok(state.manifest);
  if (options.manifest !== undefined) {
    state.manifest = await options.manifest(world);
    return ok(state.manifest);
  }
  const sent = await sendContractRequest({
    world,
    options,
    method: "GET",
    host: options.service(world).host,
    path: "/.well-known/fundus-manifest",
  });
  if (!sent.isOk) return sent;
  const { response } = sent.value;
  if (response.status !== 200) {
    return err({
      code: "bad_gateway",
      detail: `GET /.well-known/fundus-manifest answered ${response.status}.`,
    });
  }
  if (response.json === undefined) {
    return err({ code: "bad_gateway", detail: "GET /.well-known/fundus-manifest did not answer JSON." });
  }
  state.manifest = response.json;
  return ok(state.manifest);
}
