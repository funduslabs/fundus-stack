import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { KeyRing } from "../interfaces/KeyRing.ts";
import type { KeyRingConfig } from "../interfaces/KeyRingConfig.ts";
import { useKeyMaterial } from "../clients/useKeyMaterial.ts";
import { keyRingProblemsOf } from "./keyRingProblemsOf.ts";

/**
 * Makes a key ring from its configuration. Fails with an `IError`
 * (`invalid_config`) for a malformed key id or key, or an active key that
 * is not in `keys`. In `fundus.config.yaml` use `keyRingSchema` instead.
 */
export function createKeyRing(config: KeyRingConfig): IResult<KeyRing, IError<"invalid_config">> {
  const problems = keyRingProblemsOf(config);
  if (problems.length > 0) {
    const messages = problems.map((problem) => `${problem.path.join(".")}: ${problem.message}`);
    return err({ code: "invalid_config", detail: `Invalid key ring:\n  - ${messages.join("\n  - ")}` });
  }
  const keyRing: KeyRing = Object.freeze({
    activeKeyId: config.active,
    keyIds: Object.freeze(Object.keys(config.keys)),
  });
  useKeyMaterial().set(
    keyRing,
    new Map(Object.entries(config.keys).map(([keyId, key]) => [keyId, Buffer.from(key, "base64")])),
  );
  return ok(keyRing);
}
