import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createLogger } from "@fundusstack/platform-sdk/core";
import {
  createCertificateAuthority,
  issueCertificate,
  revealPrivateKey,
  type ICertificateAuthority,
} from "@fundusstack/server-sdk/mtls";
import { afterEach, describe, expect, it } from "vitest";
import { staticServerConfigSchema, startStaticServer, type IStaticServer } from "../../src/static.ts";

/** One day in milliseconds. */
const DAY_MS = 86_400_000;

const logger = createLogger({ level: "error", service: { name: "test", version: "0.0.0" } });
const servers: IStaticServer[] = [];

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => server.close()));
});

/** A build like the one of app-platform. */
function writeBuild(): string {
  const directory = mkdtempSync(join(tmpdir(), "fundus-static-server-"));
  mkdirSync(join(directory, "static", "js"), { recursive: true });
  writeFileSync(join(directory, "index.html"), "<html>__FUNDUS_CSP_NONCE__</html>");
  writeFileSync(join(directory, "static", "js", "main.0a1b2c3d.js"), "console.log(1);");
  writeFileSync(join(directory, "favicon.svg"), "<svg/>");
  return directory;
}

/** Starts a server and remembers it to stop it after the test. */
async function start(config: Record<string, unknown>): Promise<IStaticServer> {
  const server = await startStaticServer({
    // A free port of the machine; the configuration takes only fixed ones.
    config: { ...staticServerConfigSchema.parse({ host: "127.0.0.1", ...config }), port: 0 },
    logger,
  });
  if (!server.isOk) throw new Error(server.error.detail);
  servers.push(server.value);
  return server.value;
}

describe("startStaticServer over plain HTTP", () => {
  it("serves the files of the build and the app shell for every other path", async () => {
    const server = await start({
      directory: writeBuild(),
      fallback: "index.html",
      immutablePrefix: "/static/",
    });
    const hashed = await fetch(`${server.url}/static/js/main.0a1b2c3d.js`);
    expect(hashed.status).toBe(200);
    expect(hashed.headers.get("content-type")).toBe("text/javascript; charset=utf-8");
    expect(hashed.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    expect(hashed.headers.get("x-content-type-options")).toBe("nosniff");
    const icon = await fetch(`${server.url}/favicon.svg`);
    expect(icon.headers.get("cache-control")).toBe("no-cache");
    const again = await fetch(`${server.url}/favicon.svg`, {
      headers: { "if-none-match": icon.headers.get("etag") ?? "" },
    });
    expect(again.status).toBe(304);
    const pages = await Promise.all(
      ["/", "/index.html", "/notes/releases/v1.2", "/static/reports"].map(async (path) => {
        const page = await fetch(`${server.url}${path}`);
        return {
          path,
          status: page.status,
          cache: page.headers.get("cache-control"),
          text: await page.text(),
        };
      }),
    );
    for (const page of pages) {
      expect(page).toMatchObject({ status: 200, cache: "no-store" });
      expect(page.text).toContain("__FUNDUS_CSP_NONCE__");
    }
  });

  it("answers 404 for a missing hashed file, 400 for a path that leaves the build and 405 for a write", async () => {
    const server = await start({
      directory: writeBuild(),
      fallback: "index.html",
      immutablePrefix: "/static/",
    });
    expect((await fetch(`${server.url}/static/js/none.js`)).status).toBe(404);
    // fetch would resolve the dots itself; a client may send them as they are.
    expect(await rawStatusOf(server.url, "/%2e%2e/etc/passwd")).toBe(400);
    expect(await rawStatusOf(server.url, "/static/../index.html")).toBe(400);
    expect((await fetch(`${server.url}/`, { method: "POST" })).status).toBe(405);
  });

  it("answers 404 for a path without a file when there is no app shell", async () => {
    const server = await start({ directory: writeBuild() });
    expect((await fetch(`${server.url}/notes`)).status).toBe(404);
    expect((await fetch(`${server.url}/favicon.svg`)).status).toBe(200);
  });
});

describe("startStaticServer over mutual TLS", () => {
  it("serves only clients with a certificate of the authority, and the health checks to everyone", async () => {
    const authority = await authorityOf("Internal");
    const stranger = await authorityOf("Stranger");
    const directory = mkdtempSync(join(tmpdir(), "fundus-static-server-tls-"));
    const tls = {
      certificateFile: join(directory, "tls.crt"),
      privateKeyFile: join(directory, "tls.key"),
      authorityFile: join(directory, "ca.crt"),
    };
    const server = await issued(authority, "app-platform", ["server"]);
    writeFileSync(tls.certificateFile, server.cert);
    writeFileSync(tls.privateKeyFile, server.key);
    writeFileSync(tls.authorityFile, authority.certificate);
    const running = await start({ directory: writeBuild(), fallback: "index.html", tls });
    expect(running.url.startsWith("https://")).toBe(true);
    const client = await issued(authority, "service-gateway", ["client"]);
    const foreign = await issued(stranger, "service-gateway", ["client"]);
    const base = { url: `${running.url}/notes`, ca: authority.certificate };
    expect(await statusOf({ ...base, client })).toBe(200);
    expect(await statusOf(base)).toBe(403);
    expect(await statusOf({ ...base, client: foreign })).toBe(403);
    expect(await statusOf({ ...base, url: `${running.url}/health/ready` })).toBe(200);
  });
});

/** A new authority. */
async function authorityOf(commonName: string): Promise<ICertificateAuthority> {
  return createCertificateAuthority({ commonName, validForMs: DAY_MS });
}

/** A certificate of the authority for `127.0.0.1`, with its key as PEM. */
async function issued(
  authority: ICertificateAuthority,
  commonName: string,
  usages: readonly ("server" | "client")[],
): Promise<{ readonly cert: string; readonly key: string }> {
  const certificate = await issueCertificate({
    authority,
    commonName,
    usages,
    ipAddresses: ["127.0.0.1"],
    validForMs: DAY_MS,
  });
  if (!certificate.isOk) throw new Error(certificate.error.detail);
  const key = revealPrivateKey(certificate.value.privateKey);
  if (!key.isOk) throw new Error(key.error.detail);
  return { cert: certificate.value.certificate, key: key.value };
}

/** The status of a `GET` over TLS, with or without a client certificate. */
function statusOf(input: {
  readonly url: string;
  readonly ca: string;
  readonly client?: { readonly cert: string; readonly key: string };
}): Promise<number> {
  return new Promise((resolve, reject) => {
    const request = httpsRequest(input.url, { ca: input.ca, ...input.client }, (response) => {
      response.resume();
      resolve(response.statusCode ?? 0);
    });
    request.once("error", reject);
    request.end();
  });
}

/** The status of a `GET` of a path sent as it is, without the URL parsing of `fetch`. */
function rawStatusOf(base: string, path: string): Promise<number> {
  const { hostname, port } = new URL(base);
  return new Promise((resolve, reject) => {
    const request = httpRequest({ hostname, port, path }, (response) => {
      response.resume();
      resolve(response.statusCode ?? 0);
    });
    request.once("error", reject);
    request.end();
  });
}
