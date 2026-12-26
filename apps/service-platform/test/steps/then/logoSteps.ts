/** @file `Then` steps on the logo in the last response of `/organization/logo`. */
import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { deepEqual, equal, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The types of the chunks of a PNG, in their order. */
function chunkTypesOf(png: Buffer): string[] {
  const types: string[] = [];
  for (let offset = 8; offset < png.length; offset += png.readUInt32BE(offset) + 12) {
    types.push(png.toString("latin1", offset + 4, offset + 8));
  }
  return types;
}

Then(
  "the logo is a PNG of {int} × {int} pixels without metadata",
  function (this: PlatformWorld, width: number, height: number) {
    const image = readJsonPointer(this.exchanges.at(-1)?.response.json, "/data/attributes/image");
    ok(typeof image === "string", "The response has no logo.");
    const png = Buffer.from(image, "base64");
    equal(png.toString("latin1", 0, 8), "\x89PNG\r\n\x1a\n");
    deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height]);
    deepEqual([...new Set(chunkTypesOf(png))], ["IHDR", "IDAT", "IEND"]);
  },
);
