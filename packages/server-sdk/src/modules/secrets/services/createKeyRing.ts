import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "../interfaces/IKeyRing.ts";
import type { IKeyRingConfig } from "../interfaces/IKeyRingConfig.ts";
import { useKeyMaterial } from "../clients/useKeyMaterial.ts";
import { keyRingProblemsOf } from "./keyRingProblemsOf.ts";

/**
 * Makes a key ring from its configuration. Fails with an `IError`
 * (`invalid_config`) for a malformed key id or key, or an active key that
 * is not in `keys`. In `fundus.config.yaml` use `keyRingSchema` instead.
 *
 * @param config - The active key id and the base64 key of every key id.
 * @returns The frozen key ring, or `invalid_config` listing every problem of the configuration.
 */
export function createKeyRing(config: IKeyRingConfig): IResult<IKeyRing, IError<"invalid_config">> {
  const problems = keyRingProblemsOf(config);
  if (problems.length > 0) {
    const messages = problems.map((problem) => `${problem.path.join(".")}: ${problem.message}`);
    return err({ code: "invalid_config", detail: `Invalid key ring:\n  - ${messages.join("\n  - ")}` });
  }
  const keyRing: IKeyRing = Object.freeze({
    activeKeyId: config.active,
    keyIds: Object.freeze(Object.keys(config.keys)),
  });
  useKeyMaterial().set(
    keyRing,
    new Map(Object.entries(config.keys).map(([keyId, key]) => [keyId, Buffer.from(key, "base64")])),
  );
  return ok(keyRing);
}
