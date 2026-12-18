import type { KeyObject } from "node:crypto";
import type { IPrivateKey } from "../interfaces/IPrivateKey.ts";
import { usePrivateKeyMaterial } from "../clients/usePrivateKeyMaterial.ts";

/**
 * Makes the private key object of this package for a key.
 *
 * @param key - The key material.
 * @returns The key object, which does not show the material.
 */
export function wrapPrivateKey(key: KeyObject): IPrivateKey {
  const privateKey: IPrivateKey = Object.freeze({ algorithm: "ECDSA P-256" });
  usePrivateKeyMaterial().set(privateKey, key);
  return privateKey;
}
