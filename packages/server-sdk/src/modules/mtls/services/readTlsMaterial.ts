import { createPrivateKey, X509Certificate } from "node:crypto";
import { readFileSync } from "node:fs";
import { createSecureContext } from "node:tls";
import { err, ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { ITlsFiles } from "../interfaces/ITlsFiles.ts";
import type { ITlsMaterial } from "../interfaces/ITlsMaterial.ts";
import { pemCertificatesOf } from "./pemCertificatesOf.ts";
import { tlsFilesStampOf } from "./tlsFilesStampOf.ts";

/**
 * Reads and checks the TLS files: a certificate, a private key that
 * belongs to it and at least one authority. The error never contains the
 * content of a file.
 *
 * @param files - The TLS files.
 * @returns What they hold, or `invalid_config` when one is missing, unreadable or does not fit.
 */
export function readTlsMaterial(files: ITlsFiles): IResult<ITlsMaterial, IError> {
  try {
    const stamp = tlsFilesStampOf(files);
    const certificate = readFileSync(files.certificateFile, "utf8");
    const privateKey = readFileSync(files.privateKeyFile, "utf8");
    const authorities = pemCertificatesOf(readFileSync(files.authorityFile, "utf8"));
    const leaf = new X509Certificate(certificate);
    const isAuthority = authorities.length > 0 && authorities.every((block) => new X509Certificate(block).ca);
    if (!isAuthority || !leaf.checkPrivateKey(createPrivateKey(privateKey))) {
      return err({
        code: "invalid_config",
        detail: "The TLS key does not belong to the certificate, or the authority file holds no authority.",
      });
    }
    const secureContext = createSecureContext({
      cert: certificate,
      key: privateKey,
      ca: authorities,
      minVersion: "TLSv1.2",
    });
    return ok({
      certificate,
      privateKey,
      authorities,
      expiresAt: new Date(leaf.validTo),
      secureContext,
      stamp,
    });
  } catch (cause) {
    return err({ code: "invalid_config", detail: "The TLS files cannot be read.", cause });
  }
}
