import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  type ExposedAPIType,
  RSBUILD_PLUGIN_MODULE_FEDERATION_NAME,
} from "@module-federation/rsbuild-plugin";
import { createRsbuild, type RsbuildConfig, type RsbuildPlugin } from "@rsbuild/core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defineHostConfig, HOST_NAME } from "@fundusstack/build";
import { valueOf } from "./support/valueOf.ts";

/** The federation plugin as far as the tests read it. */
interface FederationPlugin {
  readonly _options: { readonly name: string; readonly shared: Record<string, Record<string, unknown>> };
}

let workspace: string;
let project: string;

async function install(directory: string, name: string, version: string) {
  const packageDirectory = join(directory, "node_modules", name);
  await mkdir(packageDirectory, { recursive: true });
  await writeFile(join(packageDirectory, "package.json"), JSON.stringify({ name, version }));
}

/** The federation plugin of the host build, once the preset's check has passed. */
async function federationOf(config: RsbuildConfig): Promise<FederationPlugin> {
  let federation: FederationPlugin | undefined;
  const reader: RsbuildPlugin = {
    name: "test:read-federation",
    setup(api) {
      api.onBeforeCreateCompiler(() => {
        const exposed = api.useExposed<ExposedAPIType>(RSBUILD_PLUGIN_MODULE_FEDERATION_NAME);
        federation = exposed?.options.browserPlugin as unknown as FederationPlugin | undefined;
      });
    },
  };
  const rsbuild = await createRsbuild({
    cwd: project,
    rsbuildConfig: { ...config, plugins: [...(config.plugins ?? []), reader] },
  });
  await rsbuild.createCompiler();
  if (federation === undefined) throw new Error("The host build has no federation plugin.");
  return federation;
}

/** The host config of the project, with `@fundusstack/*` and the query library optional. */
function hostConfig(): RsbuildConfig {
  return valueOf(
    defineHostConfig(
      {
        optionalSingletons: [
          "react-dom",
          "@tanstack/react-query",
          "@fundusstack/ui",
          "@fundusstack/module-sdk",
        ],
      },
      { root: project, logLevel: "silent" },
    ),
  );
}

beforeEach(async () => {
  workspace = await mkdtemp(join(tmpdir(), "fundus-build-shared-"));
  project = join(workspace, "apps", "module-sample");
  await mkdir(join(project, "src"), { recursive: true });
  await writeFile(join(project, "src", "index.js"), "export {};\n");
  await install(project, "react", "19.3.1");
  // Hoisted to the workspace root, as pnpm and npm workspaces may do.
  await install(workspace, "@tanstack/react-router", "1.170.0");
  await install(project, "lodash", "4.17.21");
});

afterEach(async () => {
  await rm(workspace, { recursive: true, force: true });
});

describe("the shared singletons of a host", () => {
  it("are the exact versions installed up the directory tree, under the host's name", async () => {
    const { _options: options } = await federationOf(hostConfig());
    expect(options.name).toBe(HOST_NAME);
    expect(options.shared).toMatchObject({
      react: { singleton: true, strictVersion: true, version: "19.3.1", requiredVersion: "19.3.1" },
      "@tanstack/react-router": { version: "1.170.0", requiredVersion: "1.170.0" },
    });
    expect(options.shared).not.toHaveProperty("react-dom");
    expect(options.shared).not.toHaveProperty("lodash");
  });

  it("must all be installed unless marked optional", () => {
    expect(defineHostConfig({ optionalSingletons: ["@fundusstack/module-sdk"] }, { root: project })).toEqual({
      isOk: false,
      error: {
        code: "invalid_config",
        detail:
          "The host must provide every shared singleton; not installed: react-dom, @tanstack/react-query, @fundusstack/ui.",
      },
    });
  });

  it("cannot be changed by another plugin before the build", async () => {
    const config = hostConfig();
    const tampering: RsbuildPlugin = {
      name: "test:tamper-with-federation",
      setup(api) {
        api.onBeforeCreateCompiler(() => {
          const exposed = api.useExposed<ExposedAPIType>(RSBUILD_PLUGIN_MODULE_FEDERATION_NAME);
          const federation = exposed?.options.browserPlugin as unknown as FederationPlugin | undefined;
          const react = federation?._options.shared.react;
          if (react !== undefined) react.requiredVersion = "99.0.0";
        });
      },
    };
    // Between the federation plugin, which creates its options, and the preset's check of them.
    const plugins = config.plugins ?? [];
    const rsbuild = await createRsbuild({
      cwd: project,
      rsbuildConfig: { ...config, plugins: [...plugins.slice(0, -1), tampering, ...plugins.slice(-1)] },
    });
    await expect(rsbuild.createCompiler()).rejects.toThrow(
      /Module Federation of fundus_platform breaks the module contract: shared is .*"requiredVersion":"99\.0\.0".*expected .*"requiredVersion":"19\.3\.1"/,
    );
  });
});
