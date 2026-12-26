/**
 * @file `When` steps of the registry's manifests: the stub product stops
 * serving one, serves a refused one or serves it again, and waiting until
 * the platform has read it since.
 */
import { ok } from "node:assert/strict";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { When } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When(
  "the manifest of the product {string} cannot be fetched",
  async function (this: PlatformWorld, product: string) {
    await this.environment.stubProduct.failManifest(product, "unavailable");
  },
);

When(
  "the product {string} serves an invalid manifest",
  async function (this: PlatformWorld, product: string) {
    await this.environment.stubProduct.failManifest(product, "invalid");
  },
);

When(
  "the product {string} serves the manifest of its version for the {word} platform",
  async function (this: PlatformWorld, product: string, platform: string) {
    ok(platform === "earlier" || platform === "later", `No platform is ${platform}: use earlier or later.`);
    await this.environment.stubProduct.failManifest(product, platform);
  },
);

When("the product {string} serves its manifest again", async function (this: PlatformWorld, product: string) {
  await this.environment.stubProduct.failManifest(product);
});

When(
  "the platform has read the manifest of {string} again",
  { timeout: 30_000 },
  async function (this: PlatformWorld, product: string) {
    // Refreshes run one after another: once a second read starts, the first one's outcome is stored.
    const wanted = this.environment.stubProduct.manifestReads(product) + 2;
    await waitUntil(() => this.environment.stubProduct.manifestReads(product) >= wanted || undefined, {
      timeoutMs: 20_000,
      intervalMs: 100,
      description: `the manifest of ${product} to be read again`,
    });
  },
);
