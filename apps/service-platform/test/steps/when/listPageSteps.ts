/**
 * @file `When` steps that read every page of a list, following its `next`
 * links, and remember the ids of each page; and that move the scenario to
 * a replica on the same stores whose lists use another `lists.lookupLimit`,
 * so the two strategies of permission-filtered lists can be compared.
 */
import { setTimeout as sleep } from "node:timers/promises";
import { When } from "@cucumber/cucumber";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";

/** A page of a list as the steps read it. */
interface ListPage {
  readonly data?: readonly { readonly id: string }[];
  readonly links?: { readonly next?: string | null };
}

/** The most pages a list may have before the steps call it endless. */
const MAX_PAGES = 100;

/**
 * The ids of every page of a list, read as the principal from its first
 * page on; a `429` of the gateway is waited out.
 */
async function idsOfEveryPage(
  world: PlatformWorld,
  input: { readonly principal: string; readonly path: string; readonly tenant: string },
): Promise<string[][]> {
  const pages: string[][] = [];
  let path: string | undefined = input.path;
  while (path !== undefined) {
    if (pages.length >= MAX_PAGES) throw new Error(`${input.path} has more than ${MAX_PAGES} pages.`);
    const { response } = await sendScenarioRequest(world, { ...input, method: "GET", path });
    if (response.status === 429) {
      await sleep(Number(response.headers["retry-after"] ?? "1") * 1000);
      continue;
    }
    if (response.status !== 200) throw new Error(`GET ${path} answered ${response.status}.`);
    const page = response.json as ListPage;
    pages.push((page.data ?? []).map((resource) => resource.id));
    path = page.links?.next ?? undefined;
  }
  return pages;
}

When(
  "{string} reads every page of {string} in tenant {string} as {string} once they list {int} resource(s)",
  { timeout: 30_000 },
  async function (
    this: PlatformWorld,
    principal: string,
    path: string,
    tenant: string,
    name: string,
    count: number,
  ) {
    // Relationship writes reach SpiceDB through the outbox, so a new resource is visible a moment later.
    const pages = await waitUntil(
      async () => {
        const read = await idsOfEveryPage(this, { principal, path, tenant });
        return read.flat().length === count ? read : undefined;
      },
      { timeoutMs: 20_000, description: `${path} to list ${count} resources` },
    );
    this.values.set(name, JSON.stringify(pages));
  },
);

When(
  "{string} reads every page of {string} in tenant {string} as {string}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, principal: string, path: string, tenant: string, name: string) {
    this.values.set(name, JSON.stringify(await idsOfEveryPage(this, { principal, path, tenant })));
  },
);

When(
  "the service runs with the list lookup limit {int}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, lookupLimit: number) {
    // The scenario's requests go to the replica's gateway from now on (`servicePort`).
    await startReplicaBehindGateway(this, {
      name: `lists-${this.scenarioId}`,
      config: { settings: [{ path: ["platform", "lists", "lookupLimit"], value: lookupLimit }] },
      readyTimeoutMs: 120_000,
    });
  },
);
