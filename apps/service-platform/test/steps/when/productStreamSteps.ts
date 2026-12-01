/**
 * @file `When` steps that read a streamed answer of a product (server-sent
 * events) through the proxy as a principal: to its end, or closing the
 * connection after some events or some time, like a client that goes
 * away.
 */
import { When } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readScenarioStream } from "../../support/proxy/readScenarioStream.ts";

When(
  "{string} reads the stream {string} of tenant {string}",
  { timeout: 15_000 },
  async function (this: PlatformWorld, principal: string, path: string, tenant: string) {
    await readScenarioStream(this, { principal, tenant, path });
  },
);

When(
  "{string} reads the stream {string} of tenant {string} and closes it after {int} event(s)",
  { timeout: 15_000 },
  async function (this: PlatformWorld, principal: string, path: string, tenant: string, events: number) {
    await readScenarioStream(this, { principal, tenant, path, closeAfterEvents: events });
  },
);

When(
  "{string} reads the stream {string} of tenant {string} and closes it after {int} ms",
  { timeout: 15_000 },
  async function (this: PlatformWorld, principal: string, path: string, tenant: string, ms: number) {
    await readScenarioStream(this, { principal, tenant, path, closeAfterMs: ms });
  },
);
