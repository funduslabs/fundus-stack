// @vitest-environment node
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { MOCK_SERVICE_WORKER, mockServiceWorker } from "@fundusstack/module-sdk/storybook";
import { build } from "vite";
import { describe, expect, it } from "vitest";

describe("mockServiceWorker", () => {
  it("writes the installed msw's worker into the build", async () => {
    const output = await build({
      root: import.meta.dirname,
      logLevel: "silent",
      plugins: [mockServiceWorker()],
      build: { write: false, lib: { entry: "fixtures/mockServiceWorker/entry.ts", formats: ["es"] } },
    });
    const files = (Array.isArray(output) ? output : [output]).flatMap((result) =>
      "output" in result ? result.output : [],
    );
    const worker = files.find((file) => file.fileName === MOCK_SERVICE_WORKER);
    const installed = readFileSync(
      createRequire(import.meta.url).resolve(`msw/${MOCK_SERVICE_WORKER}`),
      "utf8",
    );

    expect(worker?.type === "asset" ? worker.source : undefined).toBe(installed);
  });
});
