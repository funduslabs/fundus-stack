import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, writeFileSync } from "node:fs";
import { IncomingMessage } from "node:http";
import { Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CONTAINER_IMAGES,
  findFreePort,
  startServiceProcess,
  stopProcess,
} from "@fundusstack/testing-sdk/environment";
import { startFakeSecretSource } from "@fundusstack/testing-sdk/fakes";
import { toReceivedResponse } from "@fundusstack/testing-sdk/steps";

/** A service that answers `/health/live` and echoes its `GREETING` elsewhere. */
const SERVICE = `
import { createServer } from "node:http";
createServer((request, response) => {
  if (request.url === "/health/live") return response.writeHead(200).end("ok");
  response.writeHead(200, { "content-type": "text/plain" }).end(process.env.GREETING);
}).listen(Number(process.env.PORT));
`;

/** A directory with the build output of a service, written from `source`. */
function serviceDirectory(source: string): string {
  const directory = mkdtempSync(join(tmpdir(), "fundus-testing-service-"));
  writeFileSync(join(directory, "index.mjs"), source);
  return directory;
}

/** The input to start the service in `directory`. */
async function serviceInput(directory: string) {
  return {
    entry: join(directory, "index.mjs"),
    workingDirectory: directory,
    port: await findFreePort(),
    environment: { GREETING: "hello" },
    runDirectory: directory,
    v8CoverageDirectory: join(directory, "coverage"),
    name: "sample",
  };
}

describe("startServiceProcess", () => {
  it("starts the build output as a process with its environment and waits until it is live", async () => {
    const directory = serviceDirectory(SERVICE);
    const service = await startServiceProcess(await serviceInput(directory));
    try {
      expect(service.logFile).toBe(join(directory, "sample.log"));
      const response = await fetch(`http://127.0.0.1:${service.port}/`);
      expect(await response.text()).toBe("hello");
    } finally {
      await service.stop();
    }
    await expect(fetch(`http://127.0.0.1:${service.port}/`)).rejects.toThrow("fetch failed");
  });

  it("fails with the log when the service exits before it is live", async () => {
    const directory = serviceDirectory('console.error("no database"); process.exit(1);\n');
    await expect(startServiceProcess(await serviceInput(directory))).rejects.toThrow(/no database/);
  });

  it("ends the service when the process that started it is killed", { timeout: 20_000 }, async () => {
    const directory = serviceDirectory(SERVICE);
    const starter = join(directory, "starter.ts");
    writeFileSync(
      starter,
      `import { startServiceProcess } from ${JSON.stringify(join(import.meta.dirname, "../src/services/startServiceProcess.ts"))};
const service = await startServiceProcess(${JSON.stringify(await serviceInput(directory))});
console.log(service.port);
setInterval(() => {}, 1000);
`,
    );
    const parent = spawn(process.execPath, [starter], { stdio: ["ignore", "pipe", "inherit"] });
    const [port] = (await once(parent.stdout, "data")) as [Buffer];
    expect((await fetch(`http://127.0.0.1:${port.toString().trim()}/`)).status).toBe(200);
    parent.kill("SIGKILL");
    await expect
      .poll(
        () =>
          fetch(`http://127.0.0.1:${port.toString().trim()}/`).then(
            () => "live",
            () => "gone",
          ),
        {
          timeout: 10_000,
          interval: 200,
        },
      )
      .toBe("gone");
  });

  it("asks for a build when the entry is missing", async () => {
    const input = await serviceInput(mkdtempSync(join(tmpdir(), "fundus-testing-service-")));
    await expect(startServiceProcess(input)).rejects.toThrow("is missing; run pnpm build first");
  });
});

describe("stopProcess", () => {
  it("ends a running process and accepts one that has already exited", async () => {
    const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000);"]);
    await once(child, "spawn");
    await stopProcess(child);
    expect(child.signalCode).toBe("SIGTERM");
    await stopProcess(child);
  });
});

describe("toReceivedResponse", () => {
  /** A `node:http` response with the given status and headers. */
  function incoming(status: number, headers: Record<string, string | string[]>): IncomingMessage {
    const message = new IncomingMessage(new Socket());
    message.statusCode = status;
    message.headers = headers;
    return message;
  }

  it("parses JSON bodies and keeps the cookies apart from the headers", () => {
    const response = toReceivedResponse({
      incoming: incoming(201, {
        "content-type": "application/vnd.api+json",
        "set-cookie": ["a=1", "b=2"],
        vary: ["accept", "origin"],
      }),
      body: '{"data":null}',
    });
    expect(response).toEqual({
      status: 201,
      headers: { "content-type": "application/vnd.api+json", vary: "accept, origin" },
      cookies: ["a=1", "b=2"],
      text: '{"data":null}',
      json: { data: null },
    });
  });

  it("keeps other bodies as text only", () => {
    const response = toReceivedResponse({
      incoming: incoming(200, { "content-type": "text/plain" }),
      body: "ok",
    });
    expect(response).toEqual({
      status: 200,
      headers: { "content-type": "text/plain" },
      cookies: [],
      text: "ok",
    });
  });
});

describe("CONTAINER_IMAGES", () => {
  it("pins every image to a version", () => {
    for (const image of Object.values(CONTAINER_IMAGES))
      expect(image).toMatch(/^[\w./-]+:v?\d+\.\d+(\.\d+)?(-[\w.]+)?$/);
  });
});

describe("startFakeSecretSource", () => {
  /** An unsigned JWT of the platform; the fake does not verify its signature. */
  const token = (claims: Readonly<Record<string, unknown>>): string => {
    const part = (value: object): string => Buffer.from(JSON.stringify(value)).toString("base64url");
    return `${part({ alg: "RS256" })}.${part(claims)}.signature`;
  };
  const now = (): number => Math.floor(Date.now() / 1000);

  /** Calls the fake as a tenant, with a fresh token for its URL unless `claims` replace it. */
  const call = (
    url: string,
    path: string,
    {
      tenantId = "ten_a",
      body,
      claims,
    }: { tenantId?: string; body?: unknown; claims?: Readonly<Record<string, unknown>> } = {},
  ) =>
    fetch(`${url}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        authorization: `Bearer ${token(claims ?? { aud: url, tenantId, iat: now(), exp: now() + 60 })}`,
        "content-type": "application/vnd.api+json",
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const resolution = (entries: ReadonlyArray<{ path: string; name: string }>) => ({
    data: { type: "secret-resolutions", attributes: { entries } },
  });

  it("expects the URL it is registered with as audience when another server passes requests on", async () => {
    const url = "https://vault.example.com";
    const source = await startFakeSecretSource({ url });
    try {
      const claims = { tenantId: "ten_a", iat: now(), exp: now() + 60 };
      expect((await call(source.url, "/status", { claims: { ...claims, aud: url } })).status).toBe(200);
      expect((await call(source.url, "/status")).status).toBe(401);
    } finally {
      await source.stop();
    }
  });

  it("serves the operations of the contract for the tenant of the token", async () => {
    const source = await startFakeSecretSource({
      secrets: {
        ten_a: { "/payments/db/DB_PASSWORD": "s3cret", "/payments/API_KEY": "k", "/TOP": "t" },
      },
    });
    try {
      expect(await (await call(source.url, "/status")).json()).toEqual({
        meta: { status: "ok", contractVersion: "1.0.0" },
      });
      const listed = await (await call(source.url, "/secret-entries?filter[path]=/payments")).json();
      expect(listed).toMatchObject({
        data: [
          { type: "secret-entries", id: "/payments/db", attributes: { kind: "folder", name: "db" } },
          { id: "/payments/API_KEY", attributes: { kind: "secret", name: "API_KEY", version: "1" } },
        ],
        links: { next: null },
      });
      const firstPage = await (await call(source.url, "/secret-entries?filter[path]=/&page[size]=1")).json();
      expect(firstPage.data.map((entry: { id: string }) => entry.id)).toEqual(["/payments"]);
      const second = await call(source.url, firstPage.links.next);
      expect((await second.json()).data.map((entry: { id: string }) => entry.id)).toEqual(["/TOP"]);
      expect((await call(source.url, "/secret-entries?filter[path]=/other")).status).toBe(404);
      expect((await call(source.url, "/secret-entries?filter[path]=/a/../b")).status).toBe(400);
      expect((await call(source.url, "/secret-entries?filter[path]=/&page[size]=201")).status).toBe(400);

      const resolved = await call(source.url, "/secret-resolutions", {
        body: resolution([
          { path: "/payments/db", name: "DB_PASSWORD" },
          { path: "/payments/db", name: "OTHER" },
        ]),
      });
      expect(resolved.headers.get("cache-control")).toBe("no-store");
      expect(await resolved.json()).toEqual({
        meta: {
          secret: [
            { path: "/payments/db", name: "DB_PASSWORD", value: "s3cret" },
            {
              path: "/payments/db",
              name: "OTHER",
              error: expect.objectContaining({ status: "404", code: "secret_not_found" }),
            },
          ],
        },
      });
      const otherTenant = await call(source.url, "/secret-resolutions", {
        tenantId: "ten_b",
        body: resolution([{ path: "/", name: "TOP" }]),
      });
      expect((await otherTenant.json()).meta.secret[0].error.code).toBe("secret_not_found");
      expect(source.resolutions).toEqual([
        { tenantId: "ten_a", path: "/payments/db", name: "DB_PASSWORD" },
        { tenantId: "ten_a", path: "/payments/db", name: "OTHER" },
        { tenantId: "ten_b", path: "/", name: "TOP" },
      ]);
    } finally {
      await source.stop();
    }
  });

  it("changes, removes and withholds secrets", async () => {
    const source = await startFakeSecretSource();
    try {
      const ask = async () =>
        (
          await (
            await call(source.url, "/secret-resolutions", {
              body: resolution([{ path: "/app", name: "KEY" }]),
            })
          ).json()
        ).meta.secret[0];
      source.setSecret({ tenantId: "ten_a", path: "/app", name: "KEY", value: "first" });
      source.setSecret({ tenantId: "ten_a", path: "/app", name: "KEY", value: "second" });
      expect(await ask()).toEqual({ path: "/app", name: "KEY", value: "second" });
      const listed = await (await call(source.url, "/secret-entries?filter[path]=/app")).json();
      expect(listed.data[0].attributes.version).toBe("2");
      source.setAvailable(false);
      expect((await call(source.url, "/status")).status).toBe(503);
      source.setAvailable(true);
      source.removeSecret({ tenantId: "ten_a", path: "/app", name: "KEY" });
      expect((await ask()).error.code).toBe("secret_not_found");
      expect(() => source.setSecret({ tenantId: "ten_a", path: "/app", name: "lower", value: "x" })).toThrow(
        /full path/u,
      );
    } finally {
      await source.stop();
    }
  });

  it("refuses malformed resolutions and any token but a fresh one for its URL", async () => {
    const source = await startFakeSecretSource();
    try {
      for (const body of [
        resolution([]),
        resolution(Array.from({ length: 101 }, () => ({ path: "/", name: "A" }))),
        resolution([{ path: "app", name: "KEY" }]),
        resolution([{ path: "/app", name: "key" }]),
        { data: { type: "other", attributes: { entries: [{ path: "/", name: "A" }] } } },
      ]) {
        const refused = await call(source.url, "/secret-resolutions", { body });
        expect(refused.status).toBe(400);
        expect((await refused.json()).errors[0].code).toBe("invalid_params");
      }
      for (const claims of [
        { aud: "https://other.example", tenantId: "ten_a", iat: now(), exp: now() + 60 },
        { aud: source.url, iat: now(), exp: now() + 60 },
        { aud: source.url, tenantId: "ten_a", iat: now(), exp: now() + 120 },
        { aud: source.url, tenantId: "ten_a", iat: now() - 120, exp: now() - 60 },
        { aud: source.url, tenantId: "ten_a" },
      ]) {
        const refused = await call(source.url, "/status", { claims });
        expect(refused.status).toBe(401);
        expect((await refused.json()).errors[0].code).toBe("unauthenticated");
      }
      expect(source.resolutions).toEqual([]);
    } finally {
      await source.stop();
    }
  });
});
