import { inspect } from "node:util";
import { type IFakeSecretSource, startFakeSecretSource } from "@fundusstack/testing-sdk/fakes";
import { http, HttpResponse, type HttpResponseResolver } from "msw";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import document from "@fundusstack/server-sdk/secrets/secretSource.v1.json" with { type: "json" };
import {
  createSecretSourceClient as createSecretSourceClientResult,
  type ISecretSourceFetch,
  type ISecretSourceTokenRequest,
  SECRET_RESOLUTION_BATCH_SIZE,
  SECRET_SOURCE_CONTRACT_VERSION,
  secretSourceUrlSchema,
} from "@fundusstack/server-sdk/secrets";
import { isSecretName, isSecretPath } from "@fundusstack/platform-sdk/secrets";
import { contractSchemaOf } from "./support/contractSchemaOf.ts";
import { unwrapped } from "./support/unwrapped.ts";

/** `createSecretSourceClient` of the package, giving its value and throwing its error. */
const createSecretSourceClient = unwrapped(createSecretSourceClientResult);

const SECRET = "s3cret-value";
const TENANT = { tenantId: "ten_a" };

/** An unsigned JWT of the platform for one tenant and source; the fake does not verify the signature. */
function token({ tenantId, audience }: ISecretSourceTokenRequest): Promise<string> {
  const part = (value: object): string => Buffer.from(JSON.stringify(value)).toString("base64url");
  const iat = Math.floor(Date.now() / 1000);
  const claims = { iss: "https://acme.example/", aud: audience, tenantId, iat, exp: iat + 60 };
  return Promise.resolve(`${part({ alg: "RS256" })}.${part(claims)}.signature`);
}

let source: IFakeSecretSource;
/** The operations sent through `contractFetch`, as `<method> <path> <status>`. */
let sent: string[] = [];

/**
 * Global `fetch` that checks every answer of the fake source against the
 * schema the contract documents for its operation and status, so every test
 * that runs the client against the fake is a contract test of both.
 */
const contractFetch: ISecretSourceFetch = async (input, init) => {
  const response = await fetch(input, init);
  const path = new URL(input).pathname;
  sent.push(`${init.method} ${path} ${response.status}`);
  const schema = contractSchemaOf(path, init.method.toLowerCase(), response.status);
  if (schema === undefined) throw new Error(`The contract documents no ${response.status} of ${path}.`);
  schema.parse(await response.clone().json());
  if (path === "/secret-resolutions" && response.status === 200) {
    expect(response.headers.get("cache-control")).toBe("no-store");
  }
  return response;
};

/** A client of the fake source that checks its answers against the contract. */
const clientOfFake = (tokenOf = token) =>
  createSecretSourceClient({ url: source.url, token: tokenOf, fetch: contractFetch });

beforeAll(async () => {
  source = await startFakeSecretSource({
    secrets: {
      ten_a: {
        "/payments/db/DB_PASSWORD": SECRET,
        "/payments/db/DB_USER": "payments",
        "/payments/API_KEY": "key",
        "/TOP": "top",
      },
    },
  });
});

afterAll(async () => {
  await source.stop();
});

beforeEach(() => {
  sent = [];
  source.setAvailable(true);
});

describe("createSecretSourceClient against the fake source", () => {
  it("reads the status and the version of the contract", async () => {
    await expect(clientOfFake().status(TENANT)).resolves.toEqual({
      status: "ok",
      contractVersion: SECRET_SOURCE_CONTRACT_VERSION,
    });
    expect(sent).toEqual(["GET /status 200"]);
  });

  it("lists the entries one level below a path, page by page", async () => {
    const client = clientOfFake();
    const top = await client.listSecretEntries({ path: "/" }, TENANT);
    expect(top).toEqual({
      entries: [
        { kind: "folder", name: "payments" },
        { kind: "secret", name: "TOP", version: "1", updatedAt: expect.any(Date) },
      ],
    });
    const names: string[] = [];
    let after: string | undefined;
    do {
      const page = await client.listSecretEntries(
        { path: "/payments", size: 1, ...(after ? { after } : {}) },
        TENANT,
      );
      names.push(...page.entries.map((entry) => `${entry.kind}:${entry.name}`));
      after = page.next;
    } while (after !== undefined);
    expect(names).toEqual(["folder:db", "secret:API_KEY"]);
    expect(JSON.stringify(await client.listSecretEntries({ path: "/payments/db" }, TENANT))).not.toContain(
      SECRET,
    );
  });

  it("refuses a path without a folder, and a malformed path or page before sending it", async () => {
    const client = clientOfFake();
    await expect(client.listSecretEntries({ path: "/other" }, TENANT)).rejects.toMatchObject({
      code: "secret_not_found",
    });
    await expect(
      client.listSecretEntries({ path: "/payments" }, { tenantId: "ten_b" }),
    ).rejects.toMatchObject({
      code: "secret_not_found",
    });
    expect(sent).toEqual(["GET /secret-entries 404", "GET /secret-entries 404"]);
    for (const path of ["payments", "/payments/", "/a/../b"]) {
      await expect(client.listSecretEntries({ path }, TENANT)).rejects.toMatchObject({
        code: "invalid_secret_path",
      });
    }
    for (const page of [{ size: 0 }, { size: 201 }, { size: 1.5 }, { after: "" }]) {
      await expect(client.listSecretEntries({ path: "/", ...page }, TENANT)).rejects.toMatchObject({
        code: "invalid_params",
      });
    }
    expect(sent).toHaveLength(2);
  });

  it("resolves values in the order asked, each found or not, for the tenant of the token only", async () => {
    const client = clientOfFake();
    const before = source.resolutions.length;
    await expect(
      client.resolve(
        [
          { path: "/payments/db", name: "DB_PASSWORD" },
          { path: "/payments/db", name: "MISSING" },
          { path: "/payments/db", name: "lower" },
          { path: "/", name: "TOP" },
        ],
        TENANT,
      ),
    ).resolves.toEqual([
      { path: "/payments/db", name: "DB_PASSWORD", value: SECRET },
      { path: "/payments/db", name: "MISSING", error: expect.objectContaining({ code: "secret_not_found" }) },
      {
        path: "/payments/db",
        name: "lower",
        error: expect.objectContaining({ code: "invalid_secret_path" }),
      },
      { path: "/", name: "TOP", value: "top" },
    ]);
    expect(source.resolutions.slice(before)).toEqual([
      { tenantId: "ten_a", path: "/payments/db", name: "DB_PASSWORD" },
      { tenantId: "ten_a", path: "/payments/db", name: "MISSING" },
      { tenantId: "ten_a", path: "/", name: "TOP" },
    ]);
    const [other] = await client.resolve([{ path: "/", name: "TOP" }], { tenantId: "ten_b" });
    expect(other).toMatchObject({ error: { code: "secret_not_found" } });
    await expect(client.resolve([], TENANT)).resolves.toEqual([]);
    expect(sent).toEqual(["POST /secret-resolutions 200", "POST /secret-resolutions 200"]);
  });

  it("asks in batches of 100", async () => {
    const locations = Array.from({ length: 150 }, (_, index) => ({
      path: "/",
      name: index === 120 ? "TOP" : `K${index}`,
    }));
    const results = await clientOfFake().resolve(locations, TENANT);
    expect(results).toHaveLength(150);
    expect(results[120]).toEqual({ path: "/", name: "TOP", value: "top" });
    expect(SECRET_RESOLUTION_BATCH_SIZE).toBe(100);
    expect(sent).toEqual(["POST /secret-resolutions 200", "POST /secret-resolutions 200"]);
  });

  it("asks on every call, so a changed or removed secret shows at once", async () => {
    const client = clientOfFake();
    const location = { tenantId: "ten_c", path: "/app", name: "KEY" };
    source.setSecret({ ...location, value: "first" });
    await expect(client.resolve([location], location)).resolves.toMatchObject([{ value: "first" }]);
    source.setSecret({ ...location, value: "second" });
    await expect(client.resolve([location], location)).resolves.toMatchObject([{ value: "second" }]);
    source.removeSecret(location);
    await expect(client.resolve([location], location)).resolves.toMatchObject([
      { error: { code: "secret_not_found" } },
    ]);
  });

  it("reports a source that cannot serve", async () => {
    const client = clientOfFake();
    source.setAvailable(false);
    for (const call of [
      () => client.status(TENANT),
      () => client.listSecretEntries({ path: "/" }, TENANT),
      () => client.resolve([{ path: "/", name: "TOP" }], TENANT),
    ]) {
      await expect(call()).rejects.toMatchObject({
        code: "secret_source_unavailable",
        cause: { status: 503 },
      });
    }
    expect(sent.every((line) => line.endsWith(" 503"))).toBe(true);
  });

  it("asks for a token of the tenant with the URL of the source as audience", async () => {
    const requests: ISecretSourceTokenRequest[] = [];
    const client = clientOfFake((request) => {
      requests.push(request);
      return token(request);
    });
    await client.status(TENANT);
    expect(requests).toEqual([{ tenantId: "ten_a", audience: source.url }]);
    expect(client.audience).toBe(source.url);
  });

  it("is refused by the fake with a token for another source or without a tenant", async () => {
    for (const tokenOf of [
      ({ tenantId }: ISecretSourceTokenRequest) => token({ tenantId, audience: "https://other.example" }),
      () => Promise.resolve("opaque"),
    ]) {
      await expect(clientOfFake(tokenOf).status(TENANT)).rejects.toMatchObject({
        code: "secret_source_auth_failed",
      });
    }
    expect(sent).toEqual(["GET /status 401", "GET /status 401"]);
  });
});

/** The URL MSW answers for in `withSource`. */
const MOCKED_URL = "https://source.example/fundus";

/** Runs `work` with a client of `MOCKED_URL` while MSW answers every request there with `answer`. */
async function withSource(
  answer: HttpResponseResolver,
  work: (client: ReturnType<typeof createSecretSourceClient>) => Promise<void>,
): Promise<void> {
  const server = setupServer(http.all(`${MOCKED_URL}/*`, answer));
  server.listen({ onUnhandledFrame: "error" });
  try {
    await work(createSecretSourceClient({ url: MOCKED_URL, token, timeout: 1000 }));
  } finally {
    server.close();
  }
}

/** The error of a call that fails. */
function failureOf(call: () => Promise<unknown>): Promise<unknown> {
  return call().then(
    () => undefined,
    (error: unknown) => error,
  );
}

describe("createSecretSourceClient against answers outside the contract", () => {
  it("maps refusals without repeating what they say", async () => {
    for (const [status, code, body] of [
      [200, "secret_source_rejected", `{ "leak": "${SECRET}" `],
      [302, "secret_source_unavailable", ""],
      [400, "secret_source_rejected", `{ "errors": [{ "code": "other", "detail": "${SECRET}" }] }`],
      [
        400,
        "invalid_secret_path",
        `{ "errors": [{ "code": "invalid_secret_path", "detail": "${SECRET}" }] }`,
      ],
      [401, "secret_source_auth_failed", SECRET],
      [403, "secret_source_auth_failed", SECRET],
      [404, "secret_source_rejected", SECRET],
      [404, "secret_not_found", `{ "errors": [{ "code": "secret_not_found", "detail": "${SECRET}" }] }`],
      [429, "secret_source_unavailable", SECRET],
      [503, "secret_source_unavailable", SECRET],
    ] as const) {
      const answer = () => new HttpResponse(body, { status, headers: { location: "http://127.0.0.1:1" } });
      await withSource(answer, async (client) => {
        const failure = await failureOf(() => client.resolve([{ path: "/", name: "A" }], TENANT));
        expect(failure).toMatchObject({ code });
        expect(inspect(failure, { depth: 10 })).not.toContain(SECRET);
      });
    }
  });

  it("passes on Retry-After of a rate-limited request", async () => {
    const answer = () => new HttpResponse(null, { status: 429, headers: { "retry-after": "7" } });
    await withSource(answer, async (client) => {
      await expect(failureOf(() => client.status(TENANT))).resolves.toMatchObject({
        code: "secret_source_unavailable",
        cause: { status: 429, retryAfter: 7 },
      });
    });
  });

  it("rejects results that are not one per entry, in order", async () => {
    const asked = [
      { path: "/", name: "A" },
      { path: "/", name: "B" },
    ];
    for (const secret of [
      [{ path: "/", name: "A", value: "a" }],
      [
        { path: "/", name: "B", value: "b" },
        { path: "/", name: "A", value: "a" },
      ],
      [
        { path: "/", name: "A", value: "a", error: { code: "secret_not_found" } },
        { path: "/", name: "B", value: "b" },
      ],
      [
        { path: "/", name: "A" },
        { path: "/", name: "B", value: "b" },
      ],
    ]) {
      await withSource(
        () => HttpResponse.json({ meta: { secret } }),
        async (client) => {
          await expect(failureOf(() => client.resolve(asked, TENANT))).resolves.toMatchObject({
            code: "secret_source_rejected",
          });
        },
      );
    }
  });

  it("maps the error of one result and refuses a value larger than 64 KiB", async () => {
    const secret = [
      { path: "/", name: "A", error: { code: "forbidden" } },
      { path: "/", name: "B", error: { code: "anything", detail: SECRET } },
      { path: "/", name: "C", value: "x".repeat(65_537) },
      { path: "/", name: "D", value: "é".repeat(32_768) },
    ];
    await withSource(
      () => HttpResponse.json({ meta: { secret } }),
      async (client) => {
        const results = await client.resolve(
          secret.map(({ path, name }) => ({ path, name })),
          TENANT,
        );
        expect(results).toMatchObject([
          { error: { code: "secret_forbidden" } },
          { error: { code: "secret_source_rejected" } },
          { error: { code: "secret_source_rejected" } },
          { value: "é".repeat(32_768) },
        ]);
        expect(inspect(results, { depth: 10 })).not.toContain(SECRET);
      },
    );
  });

  it("rejects a status of another version and a next page without a cursor", async () => {
    await withSource(
      () => HttpResponse.json({ meta: { status: "ok", contractVersion: "2.0.0" } }),
      async (client) => {
        await expect(failureOf(() => client.status(TENANT))).resolves.toMatchObject({
          code: "secret_source_rejected",
        });
      },
    );
    await withSource(
      () => HttpResponse.json({ data: [], links: { next: "/secret-entries?page[after]=x" } }),
      async (client) => {
        await expect(failureOf(() => client.listSecretEntries({ path: "/" }, TENANT))).resolves.toMatchObject(
          {
            code: "secret_source_rejected",
          },
        );
      },
    );
  });

  it("reports an unreachable source and one that does not answer in time", async () => {
    await withSource(
      () => HttpResponse.error(),
      async (client) => {
        await expect(failureOf(() => client.status(TENANT))).resolves.toMatchObject({
          code: "secret_source_unavailable",
          status: 503,
        });
      },
    );
    await withSource(
      () => new Promise<Response>(() => undefined),
      async (client) => {
        await expect(failureOf(() => client.status(TENANT))).resolves.toMatchObject({
          code: "secret_source_unavailable",
          message: "The secret source did not answer in time.",
        });
      },
    );
  });
});

describe("the URL of a secret source", () => {
  it("is https, or http inside the cluster, without user info, query or fragment", () => {
    for (const url of [
      "https://secrets.example.com/fundus/",
      "http://secret-source:8080",
      "http://source.secrets.svc",
      "http://source.secrets.svc.cluster.local/api",
      "http://localhost:3000",
      "http://127.0.0.1:1",
      "http://[::1]:1",
    ]) {
      expect(secretSourceUrlSchema.safeParse(url).success).toBe(true);
      expect(createSecretSourceClient({ url, token }).audience).toBe(url.replace(/\/$/u, ""));
    }
    for (const url of [
      "http://secrets.example.com",
      "http://10.0.0.1",
      "ftp://x",
      "https://a:b@x",
      "https://x?y=1",
      "https://x#y",
      "not a url",
    ]) {
      expect(secretSourceUrlSchema.safeParse(url).success).toBe(false);
      expect(() => createSecretSourceClient({ url, token })).toThrow(
        expect.objectContaining({ code: "invalid_config" }),
      );
    }
  });

  it("takes the installation's own rule for addresses inside the cluster", () => {
    const url = "http://10.0.0.1:8080";
    expect(
      createSecretSourceClient({
        url,
        token,
        isInternalAddress: (parsed) => parsed.hostname.startsWith("10."),
      }),
    ).toMatchObject({
      audience: url,
    });
    expect(() =>
      createSecretSourceClient({ url: "http://localhost", token, isInternalAddress: () => false }),
    ).toThrow(expect.objectContaining({ code: "invalid_config" }));
  });
});

describe("the contract of secret sources", () => {
  const { Path, Name } = document.components.schemas;

  it("declares the paths and names the package checks", () => {
    const path = new RegExp(Path.pattern, "u");
    const name = new RegExp(Name.pattern, "u");
    const paths = [
      "/",
      "/a",
      "/a/b.c/d-e_f",
      "",
      "a",
      "/a/",
      "//",
      "/a//b",
      "/.",
      "/..",
      "/a/../b",
      "/a/./b",
      "/a b",
    ];
    for (const sample of paths) {
      expect(path.test(sample) && sample.length <= Path.maxLength).toBe(isSecretPath(sample));
    }
    for (const sample of ["A", "_", "DB_PASSWORD", "K2", "", "a", "2A", "A-B", "A".repeat(129)]) {
      expect(name.test(sample) && sample.length <= Name.maxLength).toBe(isSecretName(sample));
    }
  });

  it("matches the version and the batch size of the package", () => {
    expect(document.info.version).toBe(SECRET_SOURCE_CONTRACT_VERSION);
    const { entries } =
      document.components.schemas.SecretResolutionRequest.properties.data.properties.attributes.properties;
    expect(entries.maxItems).toBe(SECRET_RESOLUTION_BATCH_SIZE);
  });

  it("documents 401, 403, 429 and 503 for every operation", () => {
    for (const [path, methods] of Object.entries(document.paths)) {
      for (const [method, operation] of Object.entries(methods)) {
        for (const status of ["401", "403", "429", "503"]) {
          expect(operation.responses, `${method} ${path}`).toHaveProperty(status);
        }
      }
    }
  });
});
