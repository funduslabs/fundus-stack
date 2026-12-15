import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { hostShared, installedVersion } from "../src/shared.ts";

let workspace: string;
let project: string;

async function install(directory: string, name: string, version: string) {
  const packageDirectory = join(directory, "node_modules", name);
  await mkdir(packageDirectory, { recursive: true });
  await writeFile(join(packageDirectory, "package.json"), JSON.stringify({ name, version }));
}

beforeEach(async () => {
  workspace = await mkdtemp(join(tmpdir(), "fundus-build-shared-"));
  project = join(workspace, "apps", "module-sample");
  await mkdir(project, { recursive: true });
  await install(project, "react", "19.3.1");
  // Hoisted to the workspace root, as pnpm and npm workspaces may do.
  await install(workspace, "@tanstack/react-router", "1.170.0");
  await install(project, "lodash", "4.17.21");
});

afterEach(async () => {
  await rm(workspace, { recursive: true, force: true });
});

describe("shared singletons", () => {
  it("finds installed versions up the directory tree", () => {
    expect(installedVersion(project, "react")).toBe("19.3.1");
    expect(installedVersion(project, "@tanstack/react-router")).toBe("1.170.0");
    expect(installedVersion(project, "react-dom")).toBeUndefined();
  });

  it("lets the host provide the exact versions it is built with", () => {
    const shared = hostShared(project, [
      "react-dom",
      "@tanstack/react-query",
      "@fundusstack/ui",
      "@fundusstack/module-sdk",
    ]);
    expect(shared).toMatchObject({
      react: { singleton: true, strictVersion: true, version: "19.3.1", requiredVersion: "19.3.1" },
      "@tanstack/react-router": { version: "1.170.0", requiredVersion: "1.170.0" },
    });
    expect(shared).not.toHaveProperty("lodash");
  });

  it("refuses a host that lacks a singleton not marked optional", () => {
    expect(() => hostShared(project, ["@fundusstack/module-sdk"])).toThrow(
      "The host must provide every shared singleton; not installed: react-dom, @tanstack/react-query, @fundusstack/ui.",
    );
  });
});
