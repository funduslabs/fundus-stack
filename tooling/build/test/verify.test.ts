import { describe, expect, it } from "vitest";

import { bundledSingletons, federationOptionViolations, remoteManifestViolations } from "../src/verify.ts";

describe("bundledSingletons", () => {
  const packages: Record<string, string> = {
    "/repo/node_modules/.pnpm/react@19.3.1/node_modules/react/index.js": "react",
    "/repo/packages/ui/src/index.ts": "@funduslabs/ui",
    "/repo/node_modules/react-is/index.js": "react-is",
    "/repo/node_modules/@tanstack/router-core/dist/esm/index.js": "@tanstack/router-core",
  };

  it("names the singleton packages among the modules of a build", () => {
    expect(bundledSingletons(Object.keys(packages), (file) => packages[file])).toEqual([
      "@funduslabs/ui",
      "react",
    ]);
  });

  it("ignores modules outside any package", () => {
    expect(bundledSingletons(["/repo/src/routes.tsx"], () => undefined)).toEqual([]);
  });
});

describe("federationOptionViolations", () => {
  it("reports every option that differs from the fixed one", () => {
    expect(
      federationOptionViolations(
        { name: "fundus_sample", shared: { react: { requiredVersion: "^99.0.0" } }, dts: false },
        { name: "fundus_sample", shared: { react: { requiredVersion: "^19.3.1" } }, dts: false },
      ),
    ).toEqual([
      'shared is {"react":{"requiredVersion":"^99.0.0"}}, expected {"react":{"requiredVersion":"^19.3.1"}}',
    ]);
  });
});

describe("remoteManifestViolations", () => {
  const expected = {
    name: "fundus_sample",
    publicPath: "/_modules/sample/1.0.0/",
    exposes: ["./routes", "./Tab"],
    shared: { react: { requiredVersion: "^19.3.1" } },
  };

  it("accepts the manifest the preset emits", () => {
    expect(
      remoteManifestViolations(
        {
          name: "fundus_sample",
          metaData: { publicPath: "/_modules/sample/1.0.0/" },
          exposes: [{ path: "./routes" }, { path: "./Tab" }],
          shared: [{ name: "react", singleton: true, requiredVersion: "^19.3.1" }],
        },
        expected,
      ),
    ).toEqual([]);
  });

  it("reports a changed name, public path, missing expose or changed sharing", () => {
    expect(
      remoteManifestViolations(
        {
          name: "sample",
          metaData: { publicPath: "auto" },
          exposes: [{ path: "./Tab" }],
          shared: [
            { name: "react", singleton: false, requiredVersion: "^19.3.1" },
            { name: "lodash", singleton: true, requiredVersion: "^4.0.0" },
          ],
        },
        expected,
      ),
    ).toEqual([
      "name is sample, expected fundus_sample",
      "publicPath is auto, expected /_modules/sample/1.0.0/",
      "./routes is not exposed",
      "react is shared as singleton false with ^19.3.1, expected ^19.3.1",
      "lodash is shared but is not a singleton of the module contract",
    ]);
  });
});
