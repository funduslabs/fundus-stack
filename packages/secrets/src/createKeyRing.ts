import { FundusError } from "@fundusstack/core";
import type { KeyRing } from "./interfaces/KeyRing.ts";
import type { KeyRingConfig } from "./interfaces/KeyRingConfig.ts";
import { keyMaterial } from "./keyMaterial.ts";
import { keyRingProblemsOf } from "./keyRingProblemsOf.ts";

/**
 * Makes a key ring from its configuration. Fails with a `FundusError`
 * (`invalid_config`) for a malformed key id or key, or an active key that
 * is not in `keys`. In `fundus.config.yaml` use `keyRingSchema` instead.
 */
export function createKeyRing(config: KeyRingConfig): KeyRing {
  const problems = keyRingProblemsOf(config);
  if (problems.length > 0) {
    const messages = problems.map((problem) => `${problem.path.join(".")}: ${problem.message}`);
    throw new FundusError("invalid_config", `Invalid key ring:\n  - ${messages.join("\n  - ")}`, {
      details: { problems: messages },
    });
  }
  const keyRing: KeyRing = Object.freeze({
    activeKeyId: config.active,
    keyIds: Object.freeze(Object.keys(config.keys)),
  });
  keyMaterial.set(
    keyRing,
    new Map(Object.entries(config.keys).map(([keyId, key]) => [keyId, Buffer.from(key, "base64")])),
  );
  return keyRing;
}
