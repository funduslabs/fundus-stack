import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  createCertificateAuthority,
  issueCertificate,
  revealPrivateKey,
  type ICertificateAuthority,
  type ICertificateUsage,
} from "@fundusstack/server-sdk/mtls";
import { privateAddressOfHost } from "../wayOut/privateAddressOfHost.ts";
import { networkDomain } from "./networkDomain.ts";
import type { InternalCertificates } from "../interfaces/InternalCertificates.ts";

/** How long the certificates of a scenario are valid. */
const VALID_FOR_MS = 86_400_000;

/**
 * Creates an internal authority for a scenario with `@fundusstack/server-sdk/mtls`
 * and writes it to the folder with the certificates of the platform, the
 * gateway, the stub product and app-platform, and a client certificate of another
 * authority.
 */
export async function writeInternalCertificates(directory: string): Promise<InternalCertificates> {
  mkdirSync(directory, { recursive: true });
  const internal = await createCertificateAuthority({
    commonName: "Test internal authority",
    validForMs: VALID_FOR_MS,
  });
  const other = await createCertificateAuthority({
    commonName: "Test other authority",
    validForMs: VALID_FOR_MS,
  });
  const authorityFile = join(directory, "ca.crt");
  writeFileSync(authorityFile, internal.certificate);
  return {
    authorityFile,
    platform: await writeIssued({
      authority: internal,
      directory,
      name: "service-platform",
      usages: ["server", "client"],
    }),
    gateway: await writeIssued({
      authority: internal,
      directory,
      name: "service-gateway",
      // A server certificate too: the way out serves mutual TLS with it.
      usages: ["server", "client"],
    }),
    product: await writeIssued({ authority: internal, directory, name: "stub-product", usages: ["server"] }),
    appPlatform: await writeIssued({
      authority: internal,
      directory,
      name: "app-platform",
      usages: ["server"],
    }),
    stranger: await writeIssued({ authority: other, directory, name: "stranger", usages: ["client"] }),
  };
}

/**
 * Issues a certificate for `localhost`, every container of the run's network
 * (`*.test.internal`) and the private address of this machine, where the
 * stubs listen, and writes it and its key as `<name>.crt` and `<name>.key`. */
async function writeIssued(input: {
  readonly authority: ICertificateAuthority;
  readonly directory: string;
  readonly name: string;
  readonly usages: readonly ICertificateUsage[];
}): Promise<{ readonly certificateFile: string; readonly privateKeyFile: string }> {
  const issued = await issueCertificate({
    authority: input.authority,
    commonName: input.name,
    usages: input.usages,
    dnsNames: ["localhost", `*.${networkDomain()}`],
    ipAddresses: [privateAddressOfHost(), "127.0.0.1"],
    validForMs: VALID_FOR_MS,
  });
  if (!issued.isOk) throw new Error(issued.error.detail);
  const privateKey = revealPrivateKey(issued.value.privateKey);
  if (!privateKey.isOk) throw new Error(privateKey.error.detail);
  const certificateFile = join(input.directory, `${input.name}.crt`);
  const privateKeyFile = join(input.directory, `${input.name}.key`);
  writeFileSync(certificateFile, issued.value.certificate);
  writeFileSync(privateKeyFile, privateKey.value, { mode: 0o600 });
  return { certificateFile, privateKeyFile };
}
