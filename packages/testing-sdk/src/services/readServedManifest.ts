import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { contractStateOf } from "./contractStateOf.ts";
import { writeContractState } from "./writeContractState.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import { sendContractRequest } from "./sendContractRequest.ts";

/**
 * The manifest the product serves, read once per scenario: from the
 * `manifest` option, or else from `GET /.well-known/fundus-manifest`, which must
 * answer `200` with JSON (`bad_gateway` otherwise).
 *
 * @param world - The scenario's world, which caches the manifest once read.
 * @param options - The contract options: the `manifest` override and how to reach the service.
 * @returns The manifest, or `bad_gateway`, `invalid_config` or `not_found` when it cannot be read.
 */
export async function readServedManifest(
  world: IExchangeWorld,
  options: IContractSteps,
): Promise<IResult<unknown, IError<"bad_gateway" | "invalid_config" | "not_found">>> {
  const { manifest } = contractStateOf(world);
  if (manifest !== undefined) return ok(manifest);
  if (options.manifest !== undefined) {
    const own = await options.manifest(world);
    writeContractState(world, { manifest: own });
    return ok(own);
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
  writeContractState(world, { manifest: response.json });
  return ok(response.json);
}
