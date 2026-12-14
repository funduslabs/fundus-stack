import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { RsbuildPluginAPI } from "@rsbuild/core";
import { MODULE_ENTRY_FILE } from "../constants/MODULE_ENTRY_FILE.ts";
import type { IBuildRecord } from "../interfaces/IBuildRecord.ts";
import type { IManifestExpectation } from "../interfaces/IManifestExpectation.ts";
import { bundledSingletons } from "./bundledSingletons.ts";
import { createPackageNameLookup } from "./createPackageNameLookup.ts";
import { manifestViolations } from "./manifestViolations.ts";

/**
 * Fails the build when the module bundles a shared singleton, emits a file
 * other than the entry without a content hash, or emits an entry that does
 * not match what the preset fixed.
 * @param api The API of the preset's Rsbuild plugin.
 * @param record What the build emitted.
 * @param expected The remote name and the shared singletons.
 */
export function checkBuild(
  api: RsbuildPluginAPI,
  record: IBuildRecord,
  expected: IManifestExpectation,
): void {
  api.onAfterBuild(() => {
    const bundled = bundledSingletons(record.resources, createPackageNameLookup());
    const unhashed = [...record.unhashed].toSorted();
    record.resources.clear();
    record.unhashed.clear();
    if (bundled.length > 0) {
      throw new Error(
        `The module ${expected.name} bundles shared singletons it must take from the host: ${bundled.join(", ")}.`,
      );
    }
    if (unhashed.length > 0) {
      throw new Error(
        `The module ${expected.name} emits files without a content hash: ${unhashed.join(", ")}.`,
      );
    }
    const manifest: unknown = JSON.parse(readFileSync(join(api.context.distPath, MODULE_ENTRY_FILE), "utf8"));
    const violations = manifestViolations(manifest, expected);
    if (violations.length > 0) {
      throw new Error(
        `${MODULE_ENTRY_FILE} of ${expected.name} breaks the module contract: ${violations.join("; ")}.`,
      );
    }
  });
}
