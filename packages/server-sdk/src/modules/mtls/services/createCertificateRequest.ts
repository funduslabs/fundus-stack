import { KeyObject } from "node:crypto";
import { generateKeyPair } from "./generateKeyPair.ts";
import type { ICertificateRequest } from "../interfaces/ICertificateRequest.ts";
import { SIGNING_ALGORITHM } from "../constants/SIGNING_ALGORITHM.ts";
import { wrapPrivateKey } from "./wrapPrivateKey.ts";
import { loadX509 } from "./loadX509.ts";

/**
 * Creates a new ECDSA P-256 key and a certificate request for it, signed
 * with it: the key stays here, only the request goes to the authority.
 *
 * @param commonName - The common name the request names; the authority may set another.
 * @returns The request and its private key.
 */
export async function createCertificateRequest(commonName: string): Promise<ICertificateRequest> {
  const { Pkcs10CertificateRequestGenerator } = await loadX509();
  const keys = await generateKeyPair();
  const request = await Pkcs10CertificateRequestGenerator.create({
    name: [{ CN: [commonName] }],
    keys,
    signingAlgorithm: SIGNING_ALGORITHM,
  });
  return { request: request.toString("pem"), privateKey: wrapPrivateKey(KeyObject.from(keys.privateKey)) };
}
