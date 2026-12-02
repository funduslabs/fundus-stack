import { describe, expect, it } from "vitest";

import { bundledSingletons, remoteManifestViolations } from "../src/verify.ts";

describe("bundledSingletons", () => {
  it("finds copies of singletons in the modules of a build", () => {
    expect(
      bundledSingletons([
        "/repo/node_modules/.pnpm/react@19.3.1/node_modules/react/index.js",
        String.raw`C:\repo\node_modules\@tanstack\react-query\build\index.js`,
        "/repo/node_modules/.pnpm/react-dom@19.3.1/node_modules/react-dom/client.js",
        "/repo/node_modules/@funduslabs/ui/dist/index.js",
      ]),
    ).toEqual(["@funduslabs/ui", "@tanstack/react-query", "react", "react-dom"]);
  });

  it("ignores packages that are not shared, also those named like one", () => {
    expect(
      bundledSingletons([
        "/repo/src/routes.tsx",
        "/repo/node_modules/react-is/index.js",
        "/repo/node_modules/@tanstack/router-core/dist/index.js",
        "/repo/node_modules/@funduslabs/ui-extra/index.js",
      ]),
    ).toEqual([]);
  });
});

describe("remoteManifestViolations", () => {
  const expected = {
    name: "fundus_sample",
    publicPath: "/_modules/sample/1.0.0/",
    exposes: ["./routes", "./Tab"],
  };

  it("accepts the manifest the preset emits", () => {
    expect(
      remoteManifestViolations(
        {
          name: "fundus_sample",
          metaData: { publicPath: "/_modules/sample/1.0.0/" },
          exposes: [{ path: "./routes" }, { path: "./Tab" }],
        },
        expected,
      ),
    ).toEqual([]);
  });

  it("reports a changed name, public path or missing expose", () => {
    expect(
      remoteManifestViolations(
        { name: "sample", metaData: { publicPath: "auto" }, exposes: [{ path: "./Tab" }] },
        expected,
      ),
    ).toEqual([
      "name is sample, expected fundus_sample",
      "publicPath is auto, expected /_modules/sample/1.0.0/",
      "./routes is not exposed",
    ]);
  });
});
