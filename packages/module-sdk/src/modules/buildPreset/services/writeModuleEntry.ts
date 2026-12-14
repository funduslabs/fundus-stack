import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import type { IWriteModuleEntryArgs } from "../interfaces/IWriteModuleEntryArgs.ts";

/**
 * Writes the file the module exposes as `./module`: the module configuration
 * with the field `platform` set, so nobody writes it by hand. The copy keeps
 * the prototype, the brand of `defineModule`, so the host still recognises a
 * configuration of the shared module SDK and nothing else.
 * @param args The project root, the module file and the platform range.
 * @returns The path of the written file.
 */
export function writeModuleEntry({ root, module, platform }: IWriteModuleEntryArgs): string {
  const directory = join(root, "node_modules", ".cache", "fundus-module-sdk");
  const file = join(directory, "module.js");
  mkdirSync(directory, { recursive: true });
  writeFileSync(
    file,
    [
      "// Written by defineModuleConfig of the module SDK: the module configuration with its platform range.",
      `import configuration from ${JSON.stringify(resolve(root, module))};`,
      `const platform = ${JSON.stringify(platform)};`,
      'export default typeof configuration === "object" && configuration !== null',
      "  ? Object.freeze(Object.setPrototypeOf({ ...configuration, platform }, Object.getPrototypeOf(configuration)))",
      "  : configuration;",
      "",
    ].join("\n"),
  );
  return file;
}
