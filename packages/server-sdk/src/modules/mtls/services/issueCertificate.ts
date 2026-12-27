import { KeyObject } from "node:crypto";
import { ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import { generateKeyPair } from "./generateKeyPair.ts";
import type { IIssueCertificateArgs } from "../interfaces/IIssueCertificateArgs.ts";
import type { IIssuedCertificate } from "../interfaces/IIssuedCertificate.ts";
import { signPublicKey } from "./signPublicKey.ts";
import { wrapPrivateKey } from "./wrapPrivateKey.ts";

/**
 * Issues an end-entity certificate with a new ECDSA P-256 key, signed by
 * the authority: for a TLS client, a TLS server or both, with the names a
 * server is reached by. The certificate is valid from shortly before now,
 * so that a peer whose clock is a few minutes behind accepts it.
 *
 * @param args - The authority, the owner, its names and how long it is valid.
 * @returns The certificate and its key, or `invalid_request` when no usage
 * is given or the authority cannot sign.
 */
export async function issueCertificate(
  args: IIssueCertificateArgs,
): Promise<IResult<IIssuedCertificate, IError>> {
  const keys = await generateKeyPair();
  const signed = await signPublicKey(args, keys.publicKey);
  if (!signed.isOk) return signed;
  return ok({ ...signed.value, privateKey: wrapPrivateKey(KeyObject.from(keys.privateKey)) });
}
