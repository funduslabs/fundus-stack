import { attempt } from "@fundusstack/platform-sdk/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  findFreePort,
  type ISpiceDbEndpoint,
  type IStartedContainer,
  startSpiceDb,
} from "@fundusstack/testing-sdk/environment";
import { startFakePlatform } from "@fundusstack/testing-sdk/fakes";
import { sampleManifest } from "./sampleProduct/sampleManifest.ts";

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

let spiceDb: IStartedContainer<ISpiceDbEndpoint>;

beforeAll(async () => {
  spiceDb = await startSpiceDb();
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await spiceDb?.container.stop();
});

/** The schema SpiceDB has now; `undefined` while it has none. */
async function schemaNow(): Promise<string | undefined> {
  const response = await fetch(new URL("/v1/schema/read", spiceDb.endpoint.url), {
    method: "POST",
    headers: { authorization: `Bearer ${spiceDb.endpoint.presharedKey}`, "content-type": "application/json" },
    body: "{}",
  });
  return response.ok ? response.text() : undefined;
}

describe("startFakePlatform", () => {
  it("answers no request before it is ready", async () => {
    const port = await findFreePort();
    const starting = startFakePlatform({
      manifest: sampleManifest,
      clientSecret: "secret",
      spiceDb: spiceDb.endpoint,
      port,
    });
    // Asks from the first moment on, as a service of another run does that still knows the port.
    let answer: Response | undefined;
    while (answer === undefined) {
      const asked = await attempt(() => fetch(`http://127.0.0.1:${port}/api/platform/v1/auth/oauth/jwks`));
      if (asked.isOk) answer = asked.value;
    }
    expect(answer.status).toBe(200);
    expect(await schemaNow()).toContain(`definition ${sampleManifest.slug}/`);
    const fakePlatform = await starting;
    expect(fakePlatform.url).toBe(`http://127.0.0.1:${port}`);
    await fakePlatform.stop();
  }, 30_000);
});
