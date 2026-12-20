import { inspect } from "node:util";
import { type IFakeSecretProvider, startFakeSecretProvider } from "@fundusstack/testing";
import { http, HttpResponse, type HttpHandler } from "msw";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import document from "@fundusstack/secrets/secretProvider.v1.json" with { type: "json" };
import {
  createSecretProviderClient as createSecretProviderClientResult,
  type ISecretReference,
  parseSecretReference,
  SECRET_PROVIDER_AUDIENCE,
  secretProviderSchema,
} from "@fundusstack/secrets";
import { unwrapped } from "./support/unwrapped.ts";

/** `createSecretProviderClient` of the package, giving its value and throwing its error. */
const createSecretProviderClient = unwrapped(createSecretProviderClientResult);

const REFERENCE = "vault://kv/jira#token";
const SECRET = "s3cret-value";

/** An unsigned JWT of the calling service for one tenant and audience; the fake does not verify the signature. */
function token({
  tenantId,
  audience,
}: {
  readonly tenantId: string;
  readonly audience: string;
}): Promise<string> {
  const part = (value: object): string => Buffer.from(JSON.stringify(value)).toString("base64url");
  return Promise.resolve(`${part({ alg: "RS256" })}.${part({ tenantId, aud: audience })}.signature`);
}

let provider: IFakeSecretProvider;

beforeAll(async () => {
  provider = await startFakeSecretProvider({ secrets: { ten_a: { [REFERENCE]: SECRET } } });
});

afterAll(async () => {
  await provider.stop();
});

/** The address MSW answers for in `withProvider`. */
const MOCKED_ADDRESS = "http://127.0.0.1:8430";

/**
 * Runs `work` while MSW answers the requests to `MOCKED_ADDRESS` with
 * `answer`; outside it the fake provider of `@fundusstack/testing` answers.
 */
async function withProvider(answer: HttpHandler["resolver"], work: (address: string) => Promise<void>) {
  const server = setupServer(http.all(`${MOCKED_ADDRESS}/*`, answer));
  server.listen({ onUnhandledFrame: "error" });
  try {
    await work(MOCKED_ADDRESS);
  } finally {
    server.close();
  }
}

/** The error of a refused reference. */
async function failureOf(address: string, reference = REFERENCE): Promise<unknown> {
  const client = createSecretProviderClient({ address, token, timeout: 1000 });
  return client.resolve(reference, { tenantId: "ten_a" }).then(
    () => undefined,
    (error: unknown) => error,
  );
}

describe("createSecretProviderClient", () => {
  it("returns the secret of a reference for the tenant of the service token", async () => {
    const client = createSecretProviderClient({ address: `${provider.address}/`, token });
    await expect(client.resolve(REFERENCE, { tenantId: "ten_a" })).resolves.toEqual({ value: SECRET });
    const parsed = parseSecretReference(REFERENCE);
    if (parsed === undefined) throw new Error("unreachable");
    await expect(client.resolve(parsed, { tenantId: "ten_a" })).resolves.toEqual({ value: SECRET });
    expect(provider.resolutions.at(-1)).toEqual({ tenantId: "ten_a", reference: REFERENCE });
  });

  it("asks on every call, so a changed secret is returned", async () => {
    const client = createSecretProviderClient({ address: provider.address, token });
    const input = { tenantId: "ten_b", reference: REFERENCE };
    provider.setSecret({ ...input, secret: "first" });
    await expect(client.resolve(REFERENCE, input)).resolves.toEqual({ value: "first" });
    provider.setSecret({ ...input, secret: "second" });
    await expect(client.resolve(REFERENCE, input)).resolves.toEqual({ value: "second" });
    provider.removeSecret(input);
    await expect(client.resolve(REFERENCE, input)).rejects.toMatchObject({ code: "secret_not_found" });
  });

  it("refuses an unknown reference", async () => {
    await expect(failureOf(provider.address, "vault://kv/other#token")).resolves.toMatchObject({
      code: "secret_not_found",
      status: 404,
    });
  });

  it("sends nothing but a well-formed vault reference", async () => {
    const before = provider.resolutions.length;
    for (const reference of ["plain-secret", "other://fundus-kv/token", "vault://kv/../other#token"]) {
      await expect(failureOf(provider.address, reference)).resolves.toMatchObject({
        code: "invalid_secret_reference",
      });
    }
    const client = createSecretProviderClient({ address: provider.address, token, timeout: 1000 });
    for (const reference of [
      { scheme: "vault", mount: "kv", path: "", field: "key" },
      { scheme: "vault", mount: "kv", path: "../other", field: "key" },
      { scheme: "vault", mount: "kv", path: "app", field: "key?x=1" },
      { scheme: "vault", mount: "kv", path: "app", field: "key", version: 0 },
      { scheme: "vault", mount: "kv", path: "app", field: "key", version: 1.5 },
    ]) {
      await expect(
        client.resolve(reference as unknown as ISecretReference, { tenantId: "ten_a" }),
      ).rejects.toMatchObject({ code: "invalid_secret_reference" });
    }
    expect(provider.resolutions).toHaveLength(before);
  });

  it("refuses every reference when no provider is configured", async () => {
    let tokens = 0;
    const client = createSecretProviderClient({
      token: (context) => {
        tokens += 1;
        return token(context);
      },
    });
    for (const reference of [REFERENCE, "plain-secret"]) {
      await expect(client.resolve(reference, { tenantId: "ten_a" })).rejects.toMatchObject({
        code: "secret_provider_missing",
      });
    }
    expect(tokens).toBe(0);
  });

  it("reports an unreachable provider", async () => {
    await withProvider(
      () => HttpResponse.error(),
      async (address) => {
        await expect(failureOf(address)).resolves.toMatchObject({
          code: "secret_provider_unavailable",
          status: 503,
        });
      },
    );
  });

  it("maps the other answers without repeating what they say", async () => {
    for (const [status, code] of [
      [200, "secret_provider_rejected"],
      [302, "secret_provider_unavailable"],
      [400, "secret_provider_rejected"],
      [401, "secret_provider_auth_failed"],
      [403, "secret_provider_auth_failed"],
      [404, "secret_provider_rejected"],
      [429, "secret_provider_unavailable"],
      [503, "secret_provider_unavailable"],
    ] as const) {
      const answer = () =>
        new HttpResponse(`{ "leak": "${SECRET}" `, { status, headers: { location: "http://127.0.0.1:1" } });
      await withProvider(answer, async (address) => {
        const failure = await failureOf(address);
        expect(failure).toMatchObject({ code });
        expect(inspect(failure, { depth: 10 })).not.toContain(SECRET);
      });
    }
  });

  it("asks for a token of the tenant with the audience of the secret provider", async () => {
    const requests: unknown[] = [];
    const client = createSecretProviderClient({
      address: provider.address,
      token: (request) => {
        requests.push(request);
        return token(request);
      },
    });
    await client.resolve(REFERENCE, { tenantId: "ten_a" });
    expect(requests).toEqual([{ tenantId: "ten_a", audience: "secret-provider" }]);
    expect(SECRET_PROVIDER_AUDIENCE).toBe("secret-provider");
  });

  it("is refused by the fake with a token of another audience", async () => {
    const client = createSecretProviderClient({
      address: provider.address,
      token: ({ tenantId }) => token({ tenantId, audience: "platform" }),
    });
    await expect(client.resolve(REFERENCE, { tenantId: "ten_a" })).rejects.toMatchObject({
      code: "secret_provider_auth_failed",
    });
  });

  it("is refused by the fake without a token of a tenant", async () => {
    const client = createSecretProviderClient({
      address: provider.address,
      token: () => Promise.resolve("opaque"),
    });
    await expect(client.resolve(REFERENCE, { tenantId: "ten_a" })).rejects.toMatchObject({
      code: "secret_provider_auth_failed",
    });
  });
});

describe("secret provider configuration and contract", () => {
  it("accepts an http or https address only", () => {
    expect(secretProviderSchema.parse({ address: "http://vault-extension:3000/api/x/v1" })).toBeDefined();
    for (const address of ["vault-extension", "ftp://x", "https://a:b@x", "https://x?y=1", "https://x#y"]) {
      expect(secretProviderSchema.safeParse({ address }).success).toBe(false);
      expect(() => createSecretProviderClient({ address, token })).toThrow(
        expect.objectContaining({ code: "invalid_config" }),
      );
    }
  });

  it("declares in the contract the references the client sends", () => {
    const { pattern } =
      document.components.schemas.SecretResolutionRequest.properties.data.properties.attributes.properties
        .reference;
    const grammar = new RegExp(pattern, "u");
    for (const reference of [REFERENCE, "vault://secret/mcp/github?version=3#token"]) {
      expect(grammar.test(reference)).toBe(true);
    }
    for (const reference of ["other://kv/secret", "vault://secret#token", "vault://secret/mcp/github"]) {
      expect(grammar.test(reference)).toBe(false);
    }
  });
});
