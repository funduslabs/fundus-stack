/**
 * @file `Given` steps that make the body of `PATCH /organization/logo`: a
 * file of `test/fixtures/logos/`, a text of the scenario, or one made to size.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { logoDocumentOf } from "../../support/tenancy/logoDocumentOf.ts";
import { pngOf } from "../../support/tenancy/pngOf.ts";

/** Prepares the request that sets the logo of a tenant to a file. */
function prepareLogo(world: PlatformWorld, alias: string, file: Buffer): void {
  world.pendingRequest = { ...world.pendingRequest, body: logoDocumentOf(world, alias, file) };
}

Given(
  "the request body sets the logo of {string} to the file {string}",
  function (this: PlatformWorld, alias: string, name: string) {
    prepareLogo(this, alias, readFileSync(new URL(`../../fixtures/logos/${name}`, import.meta.url)));
  },
);

Given(
  "the request body sets the logo of {string} to the content:",
  function (this: PlatformWorld, alias: string, content: string) {
    prepareLogo(this, alias, Buffer.from(interpolate(content, this.values)));
  },
);

Given(
  "the request body sets the logo of {string} to a black PNG of {int} × {int} pixels",
  function (this: PlatformWorld, alias: string, width: number, height: number) {
    // One bit per pixel, every row led by its filter byte.
    const rows = Buffer.alloc((Math.ceil(width / 8) + 1) * height);
    prepareLogo(this, alias, pngOf({ width, height, data: deflateSync(rows) }));
  },
);

Given(
  "the request body sets the logo of {string} to a file of {int} bytes",
  function (this: PlatformWorld, alias: string, size: number) {
    prepareLogo(this, alias, Buffer.alloc(size, 1));
  },
);
