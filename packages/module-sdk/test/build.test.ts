// @vitest-environment node
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import {
  type ExposedAPIType,
  RSBUILD_PLUGIN_MODULE_FEDERATION_NAME,
} from "@module-federation/rsbuild-plugin";
import { defineModuleConfig, SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";
import type { RsbuildPlugin } from "@rsbuild/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import packageJson from "../package.json" with { type: "json" };
import {
  buildModule,
  createModuleRsbuild,
  emittedFiles,
  manifestOf,
  scratchOf,
  sampleModule,
} from "./buildHelpers.ts";

const SCRATCH = scratchOf("build");

/** The range of the platform that the installed module SDK, this package, sets. */
const PLATFORM = `^${packageJson.version.split(".").slice(0, 2).join(".")}`;

/** A plugin that changes the options of Module Federation after the preset set them. */
function tamper(options: Record<string, unknown>): RsbuildPlugin {
  return {
    name: "tamper",
    setup(api) {
      api.modifyRsbuildConfig(() => {
        api
          .useExposed<ExposedAPIType>(RSBUILD_PLUGIN_MODULE_FEDERATION_NAME)
          ?.registerOptionsTransformer((current) => ({ ...current, ...options }));
      });
    },
  };
}

beforeAll(async () => {
  await rm(SCRATCH, { recursive: true, force: true });
});

afterAll(async () => {
  await rm(SCRATCH, { recursive: true, force: true });
});

describe("the build of a module", () => {
  it("emits the entry mf-manifest.json, exposing only ./module, with addresses relative to it", async () => {
    const root = await sampleModule(SCRATCH, "sample", {
      "src/routes.ts":
        'import { Button } from "@fundusstack/module-sdk/components";\nexport const routes = () => [Button];\n',
    });
    await buildModule(root);
    const manifest = await manifestOf(root);
    expect(manifest).toMatchObject({ name: "fundus_x_invoices", metaData: { publicPath: "auto" } });
    expect(manifest["exposes"]).toEqual([expect.objectContaining({ path: "./module" })]);
    expect(manifest["shared"]).toEqual(
      SHARED_SINGLETONS["@fundusstack/module-sdk"].map((name) =>
        expect.objectContaining({ name, singleton: true, requiredVersion: `^${packageJson.version}` }),
      ),
    );
  });

  it("puts a content hash in the name of every file except the entry", async () => {
    const files = await emittedFiles(join(SCRATCH, "sample"));
    expect(files).toContain("mf-manifest.json");
    expect(files.filter((file) => file !== "mf-manifest.json" && !/\.[0-9a-f]{10}\.js$/u.test(file))).toEqual(
      [],
    );
  });

  it("sets the platform range of the installed module SDK in the exposed configuration", async () => {
    const root = join(SCRATCH, "sample");
    expect(await readFile(join(root, "src/module.ts"), "utf8")).not.toContain("platform:");
    const exposed = (await emittedFiles(root)).filter((file) => file.includes("__federation_expose_module"));
    expect(exposed).toHaveLength(1);
    expect(await readFile(join(root, "dist", exposed[0] ?? ""), "utf8")).toContain(JSON.stringify(PLATFORM));
  });

  it("fails when a second file is exposed", async () => {
    const root = await sampleModule(SCRATCH, "second-expose", { "src/other.ts": "export default 1;\n" });
    await expect(
      buildModule(root, {
        plugins: [tamper({ exposes: { "./module": "./src/module.ts", "./other": "./src/other.ts" } })],
      }),
    ).rejects.toThrow(/Module Federation of fundus_x_invoices breaks the module contract: exposes is/u);
  });

  it("fails when a plugin changes the shared singletons", async () => {
    const root = await sampleModule(SCRATCH, "tampered-shared");
    await expect(
      buildModule(root, {
        plugins: [
          tamper({ shared: { react: { import: false, singleton: true, requiredVersion: "^99.0.0" } } }),
        ],
      }),
    ).rejects.toThrow(/breaks the module contract: shared is/u);
  });

  it("fails when a file name has no content hash", async () => {
    const root = await sampleModule(SCRATCH, "unhashed");
    await expect(buildModule(root, { output: { filename: { js: "[name].js" } } })).rejects.toThrow(
      /The module fundus_x_invoices emits files without a content hash: .*\.js/u,
    );
  });

  it("replaces entries, addresses and dev reloading set for an environment", async () => {
    const root = await sampleModule(SCRATCH, "environment", { "src/page.ts": "export {};\n" });
    const rsbuild = await createModuleRsbuild(root, {
      environments: {
        web: {
          source: { entry: { page: "./src/page.ts" } },
          dev: { hmr: true, liveReload: true },
          output: { assetPrefix: "/elsewhere/" },
        },
      },
    });
    await rsbuild.initConfigs();
    const { web } = rsbuild.getNormalizedConfig().environments;
    expect(Object.keys(web?.source.entry ?? {})).toEqual(["index"]);
    expect(web?.dev).toMatchObject({ hmr: false, liveReload: false, assetPrefix: "auto" });
    expect(web?.output.assetPrefix).toBe("auto");
  });

  it.each(["platform", "X-Invoices", "x_invoices", "-x", ""])("rejects the slug %j", (slug) => {
    expect(() => defineModuleConfig({ slug, module: "./src/module.ts" })).toThrow(/slug/u);
  });

  it.each(["localhost:3100", "https://acme.example/", "*"])("rejects the host origin %j", (origin) => {
    expect(() =>
      defineModuleConfig({ slug: "x-invoices", module: "./src/module.ts", hostOrigins: [origin] }),
    ).toThrow(/Invalid host origin/u);
  });
});
