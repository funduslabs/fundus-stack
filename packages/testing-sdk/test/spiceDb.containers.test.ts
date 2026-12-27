import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  type ISpiceDbEndpoint,
  type IStartedContainer,
  startSpiceDb,
} from "@fundusstack/testing-sdk/environment";

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

let spiceDb: IStartedContainer<ISpiceDbEndpoint>;

beforeAll(async () => {
  spiceDb = await startSpiceDb();
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await spiceDb?.container.stop();
});

/** Calls SpiceDB's HTTP API with the given key. */
function callSpiceDb(path: string, body: unknown, key = spiceDb.endpoint.presharedKey): Promise<Response> {
  return fetch(new URL(path, spiceDb.endpoint.url), {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("startSpiceDb", () => {
  it("serves the HTTP API with the preshared key, where the service writes its schema", async () => {
    const schema = "definition user {}";
    expect((await callSpiceDb("/v1/schema/write", { schema })).status).toBe(200);
    const read = await callSpiceDb("/v1/schema/read", {});
    expect(read.status).toBe(200);
    expect(((await read.json()) as { schemaText: string }).schemaText).toContain("definition user {}");
  });

  it("refuses another key", async () => {
    const response = await callSpiceDb("/v1/schema/read", {}, "wrong-key");
    expect(response.ok).toBe(false);
  });
});
