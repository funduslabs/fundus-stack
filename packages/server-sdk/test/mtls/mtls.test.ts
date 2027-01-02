import { X509Certificate } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { request as httpsRequest, type Agent } from "node:https";
import { inspect } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import {
  IDLE_CONNECTION_TIMEOUT_MS,
  createCertificateAuthority,
  createMtlsAgent,
  createMtlsFetch,
  createMtlsServerOptions,
  isAuthorizedPeer,
  issueCertificate,
  loadTlsIdentity,
  readPrivateKey,
  revealPrivateKey,
  tlsFilesSchema,
  type ICertificateAuthority,
  type ITlsIdentity,
} from "@fundusstack/server-sdk/mtls";
import { DAY_MS, startServer, valueOf, writeTlsFiles } from "./support.ts";

/** Sends a GET with the agent and resolves with the status and body, or rejects with the error of the connection. */
function get(
  url: string,
  agent: Agent | undefined,
): Promise<{ readonly status: number; readonly body: string }> {
  return new Promise((resolve, reject) => {
    const outgoing = httpsRequest(url, {
      agent,
      ...(agent === undefined ? { rejectUnauthorized: false } : {}),
    });
    outgoing.once("error", reject);
    outgoing.once("response", (response) => {
      let body = "";
      response.on("data", (chunk: Buffer) => (body += chunk.toString()));
      response.once("end", () => resolve({ status: response.statusCode ?? 0, body }));
    });
    outgoing.end();
  });
}

/** Loads the identity of the files, failing the test when they cannot be read. */
function identityOf(files: Parameters<typeof loadTlsIdentity>[0]["files"]): ITlsIdentity {
  return valueOf(loadTlsIdentity({ files }));
}

/** How a client sees a handshake that the server refused. */
const REFUSED = /alert|certificate|socket hang up|ECONNRESET/u;

/** The folder of a file. */
function directoryOf(path: string): string {
  return path.slice(0, path.lastIndexOf("/"));
}

const closers: Array<() => void> = [];

afterEach(() => {
  for (const close of closers.splice(0)) close();
});

/** An authority with a short name, valid for a year. */
function authorityNamed(commonName: string): Promise<ICertificateAuthority> {
  return createCertificateAuthority({ commonName, validForMs: 365 * DAY_MS });
}

describe("certificate authorities", () => {
  it("issues certificates that verify against the authority and not against another", async () => {
    const authority = await authorityNamed("Tenant A");
    const other = await authorityNamed("Tenant B");
    const issued = valueOf(
      await issueCertificate({ authority, commonName: "client", usages: ["client"], validForMs: DAY_MS }),
    );
    const certificate = new X509Certificate(issued.certificate);
    expect(certificate.verify(new X509Certificate(authority.certificate).publicKey)).toBe(true);
    expect(certificate.verify(new X509Certificate(other.certificate).publicKey)).toBe(false);
    expect(certificate.checkIssued(new X509Certificate(authority.certificate))).toBe(true);
    expect(new X509Certificate(authority.certificate).ca).toBe(true);
    expect(certificate.ca).toBe(false);
  });

  it("never shows a private key when it is logged or serialised", async () => {
    const authority = await authorityNamed("Tenant A");
    const pem = valueOf(revealPrivateKey(authority.privateKey));
    expect(pem).toContain("BEGIN PRIVATE KEY");
    for (const shown of [JSON.stringify(authority), inspect(authority, { depth: 5 })]) {
      expect(shown).not.toContain("PRIVATE KEY");
      expect(shown).not.toContain(pem.split("\n")[1]);
    }
  });

  it("reads a stored private key back and refuses anything else", async () => {
    const authority = await authorityNamed("Tenant A");
    const pem = valueOf(revealPrivateKey(authority.privateKey));
    const read = valueOf(readPrivateKey(pem));
    expect(valueOf(revealPrivateKey(read))).toBe(pem);
    expect(readPrivateKey("not a key").isOk).toBe(false);
    expect(revealPrivateKey({ algorithm: "ECDSA P-256" }).isOk).toBe(false);
  });

  it("issues nothing without a usage", async () => {
    const authority = await authorityNamed("Tenant A");
    const result = await issueCertificate({ authority, commonName: "x", usages: [], validForMs: DAY_MS });
    expect(result.isOk).toBe(false);
  });
});

describe("mutual TLS", () => {
  it("connects a client of the trusted authority and refuses one of another authority or without a certificate", async () => {
    const tenantA = await authorityNamed("Tenant A");
    const tenantB = await authorityNamed("Tenant B");
    const serverFiles = await writeTlsFiles({
      authority: tenantA,
      trusted: tenantA,
      commonName: "server",
      usages: ["server"],
    });
    const { server, url } = await startServer(identityOf(serverFiles));
    closers.push(() => server.close());
    const forA = createMtlsAgent(
      identityOf(
        await writeTlsFiles({
          authority: tenantA,
          trusted: tenantA,
          commonName: "tenant-a",
          usages: ["client"],
        }),
      ),
    );
    const forB = createMtlsAgent(
      identityOf(
        await writeTlsFiles({
          authority: tenantB,
          trusted: tenantA,
          commonName: "tenant-b",
          usages: ["client"],
        }),
      ),
    );
    closers.push(
      () => forA?.close(),
      () => forB?.close(),
    );
    expect(await get(url, forA?.current())).toEqual({ status: 200, body: "tenant-a" });
    await expect(get(url, forB?.current())).rejects.toThrow(REFUSED);
    await expect(get(url, undefined)).rejects.toThrow(REFUSED);
  });

  it("refuses a server whose certificate another authority issued", async () => {
    const internal = await authorityNamed("Internal");
    const stranger = await authorityNamed("Stranger");
    const serverFiles = await writeTlsFiles({
      authority: stranger,
      trusted: internal,
      commonName: "server",
      usages: ["server"],
    });
    const { server, url } = await startServer(identityOf(serverFiles));
    closers.push(() => server.close());
    const client = createMtlsAgent(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "client",
          usages: ["client"],
        }),
      ),
    );
    closers.push(() => client?.close());
    await expect(get(url, client?.current())).rejects.toThrow(/certificate/u);
  });

  it("lets the service decide when the handshake does not refuse", async () => {
    const internal = await authorityNamed("Internal");
    const serverFiles = await writeTlsFiles({
      authority: internal,
      trusted: internal,
      commonName: "server",
      usages: ["server"],
    });
    const { server, url } = await startServer(identityOf(serverFiles), false);
    closers.push(() => server.close());
    server.removeAllListeners("request");
    server.on("request", (request, response) => response.end(String(isAuthorizedPeer(request.socket))));
    const client = createMtlsAgent(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "client",
          usages: ["client"],
        }),
      ),
    );
    closers.push(() => client?.close());
    expect((await get(url, client?.current())).body).toBe("true");
    expect((await get(url, undefined)).body).toBe("false");
    expect(isAuthorizedPeer({})).toBe(false);
  });

  it("sends every write at once, also from an HTTP/2 server, which Node.js lets wait by default", async () => {
    const authority = await authorityNamed("Tenant A");
    const files = await writeTlsFiles({
      authority,
      trusted: authority,
      commonName: "server",
      usages: ["server"],
    });
    expect(createMtlsServerOptions({ identity: identityOf(files) })).toMatchObject({ noDelay: true });
  });

  it("closes a kept connection before the server does, whatever the server announces", async () => {
    const internal = await authorityNamed("Internal");
    const serverFiles = await writeTlsFiles({
      authority: internal,
      trusted: internal,
      commonName: "server",
      usages: ["server"],
    });
    const { server, url } = await startServer(identityOf(serverFiles), false);
    closers.push(() => server.close());
    // A server that keeps connections much longer, as Node.js does by default (5 s).
    server.keepAliveTimeout = 60_000;
    server.removeAllListeners("request");
    server.on("request", (request, response) => response.end(String(request.socket.remotePort)));
    const client = createMtlsAgent(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "client",
          usages: ["client"],
        }),
      ),
    );
    closers.push(() => client?.close());
    const first = (await get(url, client?.current())).body;
    expect((await get(url, client?.current())).body).toBe(first);
    await new Promise((resolve) => setTimeout(resolve, IDLE_CONNECTION_TIMEOUT_MS + 200));
    expect((await get(url, client?.current())).body).not.toBe(first);
  });

  it("rotates the certificates of server and client during running traffic without losing a request", async () => {
    const internal = await authorityNamed("Internal");
    const serverFiles = await writeTlsFiles({
      authority: internal,
      trusted: internal,
      commonName: "server",
      usages: ["server"],
    });
    const clientFiles = await writeTlsFiles({
      authority: internal,
      trusted: internal,
      commonName: "client-1",
      usages: ["client"],
    });
    const serverIdentity = identityOf(serverFiles);
    const clientIdentity = identityOf(clientFiles);
    const { server, url } = await startServer(serverIdentity);
    closers.push(() => server.close());
    const client = createMtlsAgent(clientIdentity);
    closers.push(() => client?.close());
    // The files of both are replaced while the first requests run; every
    // request from the 20th on starts only once they are written, so it must
    // present the new client certificate, however long the keys take.
    const rotation = (async () => {
      await new Promise((resolve) => setTimeout(resolve, 15 * 5));
      await writeTlsFiles({
        authority: internal,
        trusted: internal,
        commonName: "server",
        usages: ["server"],
        directory: directoryOf(serverFiles.certificateFile),
      });
      await writeTlsFiles({
        authority: internal,
        trusted: internal,
        commonName: "client-2",
        usages: ["client"],
        directory: directoryOf(clientFiles.certificateFile),
      });
    })();
    const traffic = Array.from({ length: 40 }, async (_value, index) => {
      if (index >= 20) await rotation;
      await new Promise((resolve) => setTimeout(resolve, index * 5));
      return get(url, client?.current());
    });
    const answers = await Promise.all(traffic);
    expect(answers.every((answer) => answer.status === 200)).toBe(true);
    expect(answers.slice(20).every((answer) => answer.body === "client-2")).toBe(true);
    expect(serverIdentity.version()).toBe(2);
    expect(clientIdentity.version()).toBe(2);
  }, 60_000);
});

describe("TLS files", () => {
  it("refuses files whose key does not belong to the certificate, and keeps the files it has on a bad reload", async () => {
    const internal = await authorityNamed("Internal");
    const files = await writeTlsFiles({
      authority: internal,
      trusted: internal,
      commonName: "a",
      usages: ["client"],
    });
    const other = await writeTlsFiles({
      authority: internal,
      trusted: internal,
      commonName: "b",
      usages: ["client"],
    });
    const failures: string[] = [];
    const identity = valueOf(
      loadTlsIdentity({ files, onReloadFailure: (error) => failures.push(error.code) }),
    );
    const before = identity.certificate();
    writeFileSync(files.privateKeyFile, readFileSync(other.privateKeyFile));
    expect(identity.certificate()).toBe(before);
    expect(identity.version()).toBe(1);
    expect(failures).toEqual(["invalid_config", "invalid_config"]);
    expect(loadTlsIdentity({ files: { ...files, privateKeyFile: other.privateKeyFile } }).isOk).toBe(false);
    expect(loadTlsIdentity({ files: { ...files, authorityFile: "/does/not/exist" } }).isOk).toBe(false);
    expect(JSON.stringify(identity)).toBe("{}");
  });

  it("parses the configuration with a reload interval of one minute by default", () => {
    const parsed = tlsFilesSchema.parse({ certificateFile: "a", privateKeyFile: "b", authorityFile: "c" });
    expect(parsed.reloadInterval).toBe(60_000);
  });
});

describe("fetch over mutual TLS", () => {
  it("fetches from a server of the authority and refuses plain HTTP", async () => {
    const internal = await authorityNamed("Internal");
    const serverFiles = await writeTlsFiles({
      authority: internal,
      trusted: internal,
      commonName: "server",
      usages: ["server"],
    });
    const { server, url } = await startServer(identityOf(serverFiles));
    closers.push(() => server.close());
    const client = createMtlsFetch(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "fetcher",
          usages: ["client"],
        }),
      ),
    );
    const response = await client?.fetch(url, { headers: { accept: "text/plain" } });
    expect(await response?.text()).toBe("fetcher");
    const body = new Blob(["streamed"]).stream();
    const streamed = await client?.fetch(url, { method: "POST", body, duplex: "half" });
    expect(await streamed?.text()).toBe("fetcher");
    await expect(client?.fetch("http://localhost:1/")).rejects.toThrow(TypeError);
    await client?.close();
  });

  it("closes a kept connection before the server does, whatever the server announces", async () => {
    const internal = await authorityNamed("Internal");
    const { server, url } = await startServer(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "server",
          usages: ["server"],
        }),
      ),
    );
    closers.push(() => server.close());
    // A server that keeps connections much longer, and announces it in `Keep-Alive: timeout=60`.
    server.keepAliveTimeout = 60_000;
    server.removeAllListeners("request");
    server.on("request", (request, response) => response.end(String(request.socket.remotePort)));
    const client = createMtlsFetch(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "fetcher",
          usages: ["client"],
        }),
      ),
    );
    closers.push(() => void client?.close());
    const first = await (await client?.fetch(url))?.text();
    // undici puts the connection back once the answer has ended, just after `text()` resolves.
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(await (await client?.fetch(url))?.text()).toBe(first);
    await new Promise((resolve) => setTimeout(resolve, IDLE_CONNECTION_TIMEOUT_MS + 200));
    expect(await (await client?.fetch(url))?.text()).not.toBe(first);
  });

  it("sends a request that can be replayed once more when its connection breaks before the answer", async () => {
    const internal = await authorityNamed("Internal");
    const { server, url } = await startServer(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "server",
          usages: ["server"],
        }),
      ),
    );
    closers.push(() => server.close());
    // The server breaks the connection of every first attempt, as a server closing a kept connection just then.
    const attempts = new Map<string, number>();
    server.removeAllListeners("request");
    server.on("request", (request, response) => {
      const name = String(request.headers["x-name"]);
      const attempt = (attempts.get(name) ?? 0) + 1;
      attempts.set(name, attempt);
      if (attempt === 1) request.socket.destroy();
      else response.end(`attempt ${attempt}`);
    });
    const client = createMtlsFetch(
      identityOf(
        await writeTlsFiles({
          authority: internal,
          trusted: internal,
          commonName: "fetcher",
          usages: ["client"],
        }),
      ),
    );
    closers.push(() => void client?.close());
    const send = (
      name: string,
      init: {
        method?: string;
        body?: string | ReadableStream<Uint8Array>;
        duplex?: "half";
        key?: string;
      } = {},
    ) =>
      client?.fetch(url, {
        ...init,
        headers: { "x-name": name, ...(init.key === undefined ? {} : { "idempotency-key": init.key }) },
      });
    expect(await (await send("get"))?.text()).toBe("attempt 2");
    expect(await (await send("put", { method: "PUT", body: "x" }))?.text()).toBe("attempt 2");
    const keyed = { method: "POST", body: "x", key: "k1" };
    expect(await (await send("keyed", keyed))?.text()).toBe("attempt 2");
    await expect(send("post", { method: "POST", body: "x" })).rejects.toThrow("fetch failed");
    const streamed = { method: "PUT", body: new Blob(["x"]).stream(), duplex: "half" as const };
    await expect(send("streamed", streamed)).rejects.toThrow("fetch failed");
    expect(Object.fromEntries(attempts)).toEqual({ get: 2, put: 2, keyed: 2, post: 1, streamed: 1 });
  });
});
