/**
 * @file Steps for the secret source of a scenario: a source with its own
 * container, registered through the API by a principal, folders it backs,
 * and what changes in it.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { equal } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { startSecretSourceServer } from "../../support/containers/startSecretSourceServer.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { SecretSourceServer } from "../../support/interfaces/SecretSourceServer.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { folderKeyOf } from "../../support/secrets/folderKeyOf.ts";
import { postSecretResource } from "../../support/secrets/postSecretResource.ts";
import { rootFolderIdOf } from "../../support/secrets/rootFolderIdOf.ts";

/** The source of the scenario, started at the first use; `{sourceUrl}` is its URL. */
async function sourceOf(world: PlatformWorld): Promise<SecretSourceServer> {
  world.secretSourceServer ??= await startSecretSourceServer({
    name: `source-${world.scenarioId}`,
    network: world.environment.network,
  });
  world.values.set("sourceUrl", world.secretSourceServer.url);
  return world.secretSourceServer;
}

Given("a secret source runs", async function (this: PlatformWorld) {
  const { url } = await sourceOf(this);
  this.values.set("source.url", url);
});

Given(
  "the secret source holds {string} with the value {string} for {string}",
  async function (this: PlatformWorld, fullPath: string, value: string, tenant: string) {
    const end = fullPath.lastIndexOf("/");
    const source = await sourceOf(this);
    await source.setSecret({
      tenantId: requireTenant(this, tenant).id,
      path: end === 0 ? "/" : fullPath.slice(0, end),
      name: fullPath.slice(end + 1),
      value: interpolate(value, this.values),
    });
  },
);

Given(
  "{string} registered the secret source {string} in {string}",
  async function (this: PlatformWorld, principal: string, slug: string, tenant: string) {
    const { url } = await sourceOf(this);
    const id = await postSecretResource(this, {
      principal,
      tenant,
      path: "/api/platform/v1/secret-sources",
      data: { type: "secret-sources", attributes: { slug, name: `The ${slug}`, url } },
    });
    this.values.set(slug, id);
  },
);

Given(
  "{string} opened the path {string} of the secret source {string} as the folder {string} of {string}",
  async function (
    this: PlatformWorld,
    principal: string,
    sourcePath: string,
    slug: string,
    path: string,
    tenant: string,
  ) {
    const root = await rootFolderIdOf(this, { principal, tenant });
    const id = await postSecretResource(this, {
      principal,
      tenant,
      path: `/api/platform/v1/secret-folders/${root}/secret-folders`,
      data: {
        type: "secret-folders",
        attributes: { name: path.slice(1), sourcePath },
        relationships: { source: { data: { type: "secret-sources", id: this.values.get(slug) } } },
      },
    });
    this.values.set(folderKeyOf(path), id);
  },
);

When("the secret source is unavailable", async function (this: PlatformWorld) {
  await (await sourceOf(this)).setAvailable(false);
});

When("the secret source is available again", async function (this: PlatformWorld) {
  await (await sourceOf(this)).setAvailable(true);
});

When(
  "the secret source no longer holds {string} for {string}",
  async function (this: PlatformWorld, fullPath: string, tenant: string) {
    const end = fullPath.lastIndexOf("/");
    const source = await sourceOf(this);
    await source.removeSecret({
      tenantId: requireTenant(this, tenant).id,
      path: end === 0 ? "/" : fullPath.slice(0, end),
      name: fullPath.slice(end + 1),
    });
  },
);

Then(
  "the secret source resolved {string} {int} time(s)",
  async function (this: PlatformWorld, fullPath: string, count: number) {
    const resolved = await (await sourceOf(this)).resolutions();
    const matching = resolved.filter(({ path, name }) => `${path === "/" ? "" : path}/${name}` === fullPath);
    equal(matching.length, count);
  },
);

Then("the secret source received no request", async function (this: PlatformWorld) {
  equal(await (await sourceOf(this)).requestCount(), 0);
});
