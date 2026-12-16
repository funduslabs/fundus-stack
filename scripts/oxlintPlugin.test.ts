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

/** The lines that fundus/no-throw reports in a file at a path below the temporary folder. */
function throwsReported(path: string, source: string): number[] {
  const file = join(directory, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, source);
  const config = join(directory, ".oxlintrc.json");
  writeFileSync(
    config,
    JSON.stringify({
      jsPlugins: [join(import.meta.dirname, "oxlintPlugin.ts")],
      rules: { "fundus/no-throw": "error" },
    }),
  );
  const result = spawnSync("oxlint", ["-c", config, "-f", "json", file], { encoding: "utf8" });
  if (result.error) throw result.error;
  const { diagnostics } = JSON.parse(result.stdout) as {
    diagnostics: { code: string; labels: { span: { line: number } }[] }[];
  };
  return diagnostics
    .filter((diagnostic) => diagnostic.code.includes("no-throw"))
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
    deepStrictEqual(throwsReported("tooling/build/src/hooks.ts", HOOKS), [7, 12, 15]);
  });

  void it("forbids the same throws outside tooling/build", () => {
    deepStrictEqual(throwsReported("packages/x/src/hooks.ts", HOOKS), [3, 7, 12, 15]);
  });
});
