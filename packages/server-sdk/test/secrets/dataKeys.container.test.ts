/**
 * @file The data key tests against the transit engine of a real OpenBao
 * (`pnpm test:features`, needs Docker).
 */
import { GenericContainer, type StartedTestContainer, Wait } from "testcontainers";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTransitKeyManagement as createTransitKeyManagementResult } from "@fundusstack/server-sdk/secrets";
import { describeDataKeys } from "./dataKeysSuite.ts";
import { unwrapped, valueOf } from "./support/unwrapped.ts";

/** `createTransitKeyManagement` of the package, giving its value and throwing its error. */
const createTransitKeyManagement = unwrapped(createTransitKeyManagementResult);

const IMAGE = "openbao/openbao:2.4.4";
const TOKEN = "test-root-token";

let container: StartedTestContainer;
let address: string;

/** A call to the API of the server, for its setup. */
async function bao(path: string, body: object = {}): Promise<void> {
  const response = await fetch(`${address}/v1/${path}`, {
    method: "POST",
    headers: { "x-vault-token": TOKEN },
    body: JSON.stringify(body),
  });
  expect(response.ok).toBe(true);
}

beforeAll(async () => {
  container = await new GenericContainer(IMAGE)
    .withCommand(["server", "-dev", `-dev-root-token-id=${TOKEN}`, "-dev-listen-address=0.0.0.0:8200"])
    .withExposedPorts(8200)
    .withWaitStrategy(Wait.forHttp("/v1/sys/health", 8200))
    .start();
  address = `http://${container.getHost()}:${container.getMappedPort(8200)}`;
  await bao("sys/mounts/transit", { type: "transit" });
  await bao("transit/keys/fundus");
}, 120_000);

afterAll(async () => {
  await container.stop();
});

const create = () =>
  valueOf(createTransitKeyManagementResult({ address, mount: "transit", key: "fundus", token: TOKEN }));

describeDataKeys("the transit engine of OpenBao", () => ({
  create,
  rotateMasterKey: async () => {
    await bao("transit/keys/fundus/rotate");
    return create();
  },
}));

describe("an unusable transit engine", () => {
  it("fails without naming the token", async () => {
    const broken = createTransitKeyManagement({ address, mount: "transit", key: "fundus", token: "wrong" });
    await expect(broken.needsRewrap("vault:v1:abc")).rejects.toThrow(/Transit keys failed: HTTP 403$/);
  });
});
