import { attemptSync } from "@fundusstack/platform-sdk/core";
import type { IPublicJwk } from "../interfaces/IPublicJwk.ts";
import { isJsonObject } from "./isJsonObject.ts";
import { PRIVATE_JWK_MEMBERS } from "../constants/PRIVATE_JWK_MEMBERS.ts";

/**
 * The public RSA or EC key in a JSON text; a key with a private member is
 * refused, so a private key never leaves the browser.
 *
 * @param text The JWK as typed.
 * @returns The key, or `undefined` for anything else.
 */
export function publicKeyOf(text: string): IPublicJwk | undefined {
  const parsed = attemptSync((): unknown => JSON.parse(text));
  if (!parsed.isOk || !isJsonObject(parsed.value)) return undefined;
  const key = parsed.value;
  const kty = key["kty"];
  if (kty !== "RSA" && kty !== "EC") return undefined;
  if (PRIVATE_JWK_MEMBERS.some((member) => member in key)) return undefined;
  return { ...key, kty };
}
