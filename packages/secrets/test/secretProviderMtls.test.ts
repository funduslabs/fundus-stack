import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TLSSocket } from "node:tls";
import {
  createCertificateAuthority,
  createMtlsFetch,
  createMtlsServerOptions,
  type ICertificateAuthority,
  type ICertificateUsage,
  type IMtlsFetch,
  issueCertificate,
  type ITlsIdentity,
  loadTlsIdentity,
  revealPrivateKey,
} from "@fundusstack/mtls";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createSecretProviderClient as createSecretProviderClientResult,
  type ISecretProviderFetchInit,
} from "@fundusstack/secrets";
import { unwrapped } from "./support/unwrapped.ts";

/** `createSecretProviderClient` of the package, giving its value and throwing its error. */
const createSecretProviderClient = unwrapped(createSecretProviderClientResult);

const REFERENCE = "vault://kv/jira#token";
const SECRET = "s3cret-value";
const DAY_MS = 86_400_000;

/** A token the provider of this test does not check. */
const token = (): Promise<string> => Promise.resolve("service-token");

/** Unwraps a result of `@fundusstack/mtls`, failing the test on an error. */
function valueOf<TValue>(
  result: { readonly isOk: true; readonly value: TValue } | { readonly isOk: false; readonly error: unknown },
): TValue {
  if (!result.isOk) throw new Error(`Unexpected error: ${JSON.stringify(result.error)}`);
  return result.value;
}

/**
 * The TLS identity of a certificate of `issuer` for `localhost` that trusts
 * `trusted` (the issuer when absent), from files in a fresh directory.
 */
async function identityOf(
  issuer: ICertificateAuthority,
  commonName: string,
  usages: readonly ICertificateUsage[],
  trusted = issuer,
): Promise<ITlsIdentity> {
  const issued = valueOf(
    await issueCertificate({
      authority: issuer,
      commonName,
      usages,
      dnsNames: ["localhost"],
      validForMs: DAY_MS,
    }),
  );
  const directory = mkdtempSync(join(tmpdir(), "fundus-secrets-mtls-"));
  const files = {
    certificateFile: join(directory, "tls.crt"),
    privateKeyFile: join(directory, "tls.key"),
    authorityFile: join(directory, "ca.crt"),
    reloadInterval: 0,
  };
  writeFileSync(files.certificateFile, issued.certificate);
  writeFileSync(files.privateKeyFile, valueOf(revealPrivateKey(issued.privateKey)));
  writeFileSync(files.authorityFile, trusted.certificate);
  return valueOf(loadTlsIdentity({ files }));
}

let authority: ICertificateAuthority;
let server: Server;
let address: string;
let mtlsFetch: IMtlsFetch;
/** The common names of the client certificates the provider saw. */
const callers: string[] = [];

/**
 * A secret provider of an installation with mutual TLS: it completes the
 * handshake without a client certificate and then refuses the request with
 * `403`, as the provider of Fundus Cloud does.
 */
beforeAll(async () => {
  authority = await createCertificateAuthority({ commonName: "Internal", validForMs: 365 * DAY_MS });
  const options = createMtlsServerOptions({
    identity: await identityOf(authority, "secret-provider", ["server"]),
    shouldRejectInHandshake: false,
  });
  if (options === undefined) throw new Error("No server options.");
  server = createServer({ ...options, ca: [...options.ca] }, (request, response) => {
    const socket = request.socket;
    if (!(socket instanceof TLSSocket) || !socket.authorized) {
      response.writeHead(403, { "content-type": "application/vnd.api+json" });
      response.end(JSON.stringify({ errors: [{ status: "403", code: "forbidden" }] }));
      return;
    }
    callers.push(String(socket.getPeerCertificate().subject?.CN ?? ""));
    response.writeHead(200, { "content-type": "application/vnd.api+json" });
    response.end(JSON.stringify({ meta: { secret: SECRET } }));
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const bound = server.address();
  if (bound === null || typeof bound === "string") throw new Error("No port.");
  address = `https://localhost:${bound.port}`;
  const fetcher = createMtlsFetch(await identityOf(authority, "mcp-gateway", ["client"]));
  if (fetcher === undefined) throw new Error("No mTLS fetch.");
  mtlsFetch = fetcher;
});

afterAll(async () => {
  await mtlsFetch.close();
  server.closeAllConnections();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe("createSecretProviderClient with an injected fetch", () => {
  it("presents the service's client certificate with the mTLS fetch", async () => {
    const client = createSecretProviderClient({ address, token, fetch: mtlsFetch.fetch });
    await expect(client.resolve(REFERENCE, { tenantId: "ten_a" })).resolves.toEqual({ value: SECRET });
    expect(callers.at(-1)).toBe("mcp-gateway");
  });

  it("is refused without a client certificate of the installation", async () => {
    // Trusts the provider, as NODE_EXTRA_CA_CERTS does in the chart, but its certificate is of another authority.
    const other = await createCertificateAuthority({ commonName: "Other", validForMs: DAY_MS });
    const foreign = createMtlsFetch(await identityOf(other, "other", ["client"], authority));
    if (foreign === undefined) throw new Error("No mTLS fetch.");
    try {
      const client = createSecretProviderClient({ address, token, fetch: foreign.fetch });
      await expect(client.resolve(REFERENCE, { tenantId: "ten_a" })).rejects.toMatchObject({
        code: "secret_provider_auth_failed",
      });
    } finally {
      await foreign.close();
    }
  });

  it("sends one POST through the injected fetch and follows no redirect", async () => {
    const requests: Array<{ readonly input: string; readonly init: ISecretProviderFetchInit }> = [];
    const client = createSecretProviderClient({
      address,
      token,
      fetch: (input, init) => {
        requests.push({ input, init });
        return Promise.resolve(Response.json({ meta: { secret: SECRET } }));
      },
    });
    await expect(client.resolve(REFERENCE, { tenantId: "ten_a" })).resolves.toEqual({ value: SECRET });
    expect(requests).toHaveLength(1);
    expect(requests[0]?.input).toBe(`${address}/secret-resolutions`);
    expect(requests[0]?.init).toMatchObject({
      method: "POST",
      redirect: "manual",
      headers: { authorization: "Bearer service-token" },
    });
    expect(JSON.parse(requests[0]?.init.body ?? "{}")).toEqual({
      data: { type: "secret-resolutions", attributes: { reference: REFERENCE } },
    });
  });

  it("reports a failing injected fetch as an unreachable provider", async () => {
    const client = createSecretProviderClient({
      address,
      token,
      fetch: () => Promise.reject(new TypeError("fetch failed")),
    });
    await expect(client.resolve(REFERENCE, { tenantId: "ten_a" })).rejects.toMatchObject({
      code: "secret_provider_unavailable",
    });
  });
});
