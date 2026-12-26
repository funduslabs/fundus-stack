import { mkdtempSync, renameSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:https";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { TLSSocket } from "node:tls";
import { join } from "node:path";
import {
  createMtlsServerOptions,
  issueCertificate,
  revealPrivateKey,
  type ICertificateAuthority,
  type ICertificateUsage,
  type ITlsFiles,
  type ITlsIdentity,
} from "@fundusstack/server-sdk/mtls";

/** One day in milliseconds. */
export const DAY_MS = 86_400_000;

/** Unwraps a result of the package, failing the test on an error. */
export function valueOf<TValue>(
  result: { readonly isOk: true; readonly value: TValue } | { readonly isOk: false; readonly error: unknown },
): TValue {
  if (!result.isOk) throw new Error(`Unexpected error: ${JSON.stringify(result.error)}`);
  return result.value;
}

/**
 * Issues a certificate of the authority for `localhost` and writes it, its
 * key and the trusted authority to a fresh directory; checked again at once.
 */
export async function writeTlsFiles(input: {
  readonly authority: ICertificateAuthority;
  readonly trusted: ICertificateAuthority;
  readonly commonName: string;
  readonly usages: readonly ICertificateUsage[];
  readonly directory?: string;
}): Promise<ITlsFiles> {
  const directory = input.directory ?? mkdtempSync(join(tmpdir(), "fundus-mtls-test-"));
  const issued = valueOf(
    await issueCertificate({
      authority: input.authority,
      commonName: input.commonName,
      usages: input.usages,
      dnsNames: ["localhost"],
      validForMs: DAY_MS,
    }),
  );
  const files: ITlsFiles = {
    certificateFile: join(directory, "tls.crt"),
    privateKeyFile: join(directory, "tls.key"),
    authorityFile: join(directory, "ca.crt"),
    reloadInterval: 0,
  };
  // Written next to the files and renamed, as Kubernetes swaps a Secret's files at once.
  replaceFile(files.certificateFile, issued.certificate);
  replaceFile(files.privateKeyFile, valueOf(revealPrivateKey(issued.privateKey)));
  replaceFile(files.authorityFile, input.trusted.certificate);
  return files;
}

/** Replaces a file in one step. */
function replaceFile(path: string, content: string): void {
  writeFileSync(`${path}.next`, content);
  renameSync(`${path}.next`, path);
}

/** Starts an HTTPS server with the identity that answers `200` with the common name of the client. */
export async function startServer(
  identity: ITlsIdentity,
  shouldRejectInHandshake = true,
): Promise<{ readonly server: Server; readonly url: string }> {
  const options = createMtlsServerOptions({ identity, shouldRejectInHandshake });
  if (options === undefined) throw new Error("No server options.");
  const server = createServer({ ...options, ca: [...options.ca] }, (request, response) => {
    const socket = request.socket;
    const peer = socket instanceof TLSSocket ? socket.getPeerCertificate().subject?.CN : undefined;
    response.end(String(peer ?? ""));
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  return { server, url: `https://localhost:${port}/` };
}
