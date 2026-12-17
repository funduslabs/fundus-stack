// Tests of the rules of oxlintPlugin.ts: runs oxlint with only those rules on files written to a
// temporary folder and compares the lines it reports.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { deepStrictEqual } from "node:assert/strict";

const directory = mkdtempSync(join(tmpdir(), "oxlint-plugin-"));
after(() => rmSync(directory, { recursive: true, force: true }));

/** The lines that a rule of the plugin reports in a file at a path below the temporary folder. */
function reported(rule: string, path: string, source: string): number[] {
  const file = join(directory, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, source);
  const config = join(directory, ".oxlintrc.json");
  writeFileSync(
    config,
    JSON.stringify({
      jsPlugins: [join(import.meta.dirname, "oxlintPlugin.ts")],
      rules: { [`fundus/${rule}`]: "error" },
    }),
  );
  const result = spawnSync("oxlint", ["-c", config, "-f", "json", file], { encoding: "utf8" });
  if (result.error) throw result.error;
  const { diagnostics } = JSON.parse(result.stdout) as {
    diagnostics: { code: string; labels: { span: { line: number } }[] }[];
  };
  return diagnostics
    .filter((diagnostic) => diagnostic.code.includes(rule))
    .map((diagnostic) => diagnostic.labels[0]?.span.line ?? 0);
}

const HOOKS = `export function check(api) {
  api.onBeforeCreateCompiler(() => {
    throw new Error("allowed");
  });
  api.onBeforeCreateCompiler(() => {
    const nested = () => {
      throw new Error("forbidden: not directly in the hook");
    };
    nested();
  });
  other.onBeforeCreateCompiler(() => {
    throw new Error("forbidden: not the plugin api");
  });
  api.useExposed(() => {
    throw new Error("forbidden: not a hook");
  });
}
`;

void describe("fundus/no-throw", () => {
  void it("allows a throw directly in a hook of the plugin api in tooling/build only", () => {
    deepStrictEqual(reported("no-throw", "tooling/build/src/hooks.ts", HOOKS), [7, 12, 15]);
  });

  void it("forbids the same throws outside tooling/build", () => {
    deepStrictEqual(reported("no-throw", "packages/x/src/hooks.ts", HOOKS), [3, 7, 12, 15]);
  });
});

/** Imports of the module access, a file of shared/ and a package, written from a folder `depth` levels below src/. */
function importsFrom(depth: number): string {
  const up = "../".repeat(depth) || "./";
  return `import { a } from "${up}modules/access/services/a.ts";
import type { B } from "${up}modules/access/index.ts";
export { c } from "${up}shared/c.ts";
const d = await import("${up}modules/access/index.ts");
import { e } from "@funduslabs/core";
`;
}

void describe("fundus/no-module-import", () => {
  void it("forbids a module to import another module, also for types and dynamically", () => {
    deepStrictEqual(
      reported("no-module-import", "service/src/modules/billing/services/pay.ts", importsFrom(3)),
      [1, 2, 4],
    );
  });

  void it("allows a module to import itself and the folders at the top of src", () => {
    deepStrictEqual(
      reported("no-module-import", "service/src/modules/access/services/pay.ts", importsFrom(3)),
      [],
    );
  });

  void it("forbids a folder at the top of src other than the four to import a module", () => {
    deepStrictEqual(reported("no-module-import", "service/src/shared/x.ts", importsFrom(1)), [1, 2, 4]);
  });

  void it("allows routes, middleware, plugins, commands and files directly in src to import a module", () => {
    deepStrictEqual(reported("no-module-import", "service/src/routes/x.get.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/middleware/01.x.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/plugins/x.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/commands/x.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/x.ts", importsFrom(0)), []);
  });
});
