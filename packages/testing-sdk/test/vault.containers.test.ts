import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  type IStartedContainer,
  startVault,
  type IVaultEndpoint,
} from "@fundusstack/testing-sdk/environment";

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

let vault: IStartedContainer<IVaultEndpoint>;

beforeAll(async () => {
  vault = await startVault();
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await vault?.container.stop();
});

/** Calls Vault's HTTP API with the given token. */
function callVault(
  path: string,
  init: RequestInit = {},
  token = vault.endpoint.rootToken,
): Promise<Response> {
  return fetch(new URL(path, vault.endpoint.url), {
    ...init,
    headers: { "x-vault-token": token, "content-type": "application/json" },
  });
}

describe("startVault", () => {
  it("serves a KV v2 engine at secret/ to the root token", async () => {
    const written = await callVault("/v1/secret/data/crm/api-key", {
      method: "POST",
      body: JSON.stringify({ data: { value: "s3cret" } }),
    });
    expect(written.status).toBe(200);
    const read = await callVault("/v1/secret/data/crm/api-key");
    expect(((await read.json()) as { data: { data: unknown } }).data.data).toEqual({ value: "s3cret" });
  });

  it("refuses another token", async () => {
    expect((await callVault("/v1/secret/data/crm/api-key", {}, "wrong-token")).status).toBe(403);
  });
});
