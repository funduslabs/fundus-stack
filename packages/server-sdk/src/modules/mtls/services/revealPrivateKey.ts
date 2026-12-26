import { err, ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { IPrivateKey } from "../interfaces/IPrivateKey.ts";
import { usePrivateKeyMaterial } from "../clients/usePrivateKeyMaterial.ts";

/**
 * Returns the material of a private key as PKCS #8 PEM, to store it
 * encrypted or to hand it to TLS. Never log the result.
 *
 * @param privateKey - A key made or read by this package.
 * @returns The PEM, or `internal` for a key this package did not make.
 */
export function revealPrivateKey(privateKey: IPrivateKey): IResult<string, IError> {
  const material = usePrivateKeyMaterial().get(privateKey);
  if (material === undefined) {
    return err({ code: "internal", detail: "The private key was not made by @fundusstack/server-sdk/mtls." });
  }
  return ok(material.export({ type: "pkcs8", format: "pem" }));
}
