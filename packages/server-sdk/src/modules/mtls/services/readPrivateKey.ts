import { createPrivateKey } from "node:crypto";
import { err, ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { IPrivateKey } from "../interfaces/IPrivateKey.ts";
import { wrapPrivateKey } from "./wrapPrivateKey.ts";

/**
 * Reads a private key from PEM, such as the stored key of an authority.
 *
 * @param pem - A PKCS #8 PEM of an ECDSA P-256 key.
 * @returns The key, or `invalid_request` for anything else.
 */
export function readPrivateKey(pem: string): IResult<IPrivateKey, IError> {
  try {
    const key = createPrivateKey(pem);
    if (key.asymmetricKeyType !== "ec" || key.asymmetricKeyDetails?.namedCurve !== "prime256v1") {
      return err({ code: "invalid_request", detail: "The private key is not an ECDSA P-256 key." });
    }
    return ok(wrapPrivateKey(key));
  } catch (cause) {
    return err({ code: "invalid_request", detail: "The private key cannot be read.", cause });
  }
}
