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
  startFakeSecretProvider,
  startServiceProcess,
  stopProcess,
  toReceivedResponse,
} from "@fundusstack/testing";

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

describe("startFakeSecretProvider", () => {
  /** An unsigned service token of a tenant; the fake does not verify its signature. */
  const token = (tenantId: string, audience = "secret-provider"): string => {
    const part = (value: object): string => Buffer.from(JSON.stringify(value)).toString("base64url");
    return `${part({ alg: "RS256" })}.${part({ tenantId, aud: audience })}.signature`;
  };

  /** Asks the fake for a reference as a tenant. */
  const resolve = (address: string, tenantId: string, reference: string, audience?: string) =>
    fetch(`${address}/secret-resolutions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token(tenantId, audience)}`,
        "content-type": "application/vnd.api+json",
      },
      body: JSON.stringify({ data: { type: "secret-resolutions", attributes: { reference } } }),
    });

  it("answers the secrets of each tenant and records what it was asked", async () => {
    const provider = await startFakeSecretProvider({
      secrets: { ten_a: { "vault://kv/jira#token": "s3cret" } },
    });
    try {
      const found = await resolve(provider.address, "ten_a", "vault://kv/jira#token");
      expect(await found.json()).toEqual({ meta: { secret: "s3cret" } });
      expect((await resolve(provider.address, "ten_b", "vault://kv/jira#token")).status).toBe(404);
      provider.setSecret({ tenantId: "ten_b", reference: "vault://kv/jira#token", secret: "other" });
      expect(await (await resolve(provider.address, "ten_b", "vault://kv/jira#token")).json()).toEqual({
        meta: { secret: "other" },
      });
      provider.removeSecret({ tenantId: "ten_a", reference: "vault://kv/jira#token" });
      expect((await resolve(provider.address, "ten_a", "vault://kv/jira#token")).status).toBe(404);
      expect((await resolve(provider.address, "ten_a", "other://kv/jira")).status).toBe(400);
      expect(provider.resolutions).toHaveLength(4);
      expect((await resolve(provider.address, "ten_b", "vault://kv/jira#token", "platform")).status).toBe(
        401,
      );
      expect(provider.resolutions).toHaveLength(4);
    } finally {
      await provider.stop();
    }
  });
});
