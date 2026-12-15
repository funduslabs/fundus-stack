import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DEV_HOST_MODULE_PATH } from "../constants/DEV_HOST_MODULE_PATH.ts";
import { MODULE_ENTRY_FILE } from "../constants/MODULE_ENTRY_FILE.ts";
import { MODULE_EXPOSE } from "../constants/MODULE_EXPOSE.ts";
import { MODULE_SDK_PACKAGE } from "../constants/MODULE_SDK_PACKAGE.ts";
import type { IStartDevHostArgs } from "../interfaces/IStartDevHostArgs.ts";
import { devHostShared } from "./devHostShared.ts";

/**
 * Writes the entry of the development host's page: it imports every shared
 * singleton the module installed, so the host provides them, registers the
 * module's development server as a remote, on the host's own origin, and
 * mounts `DevHost` of the module SDK with its `./module`.
 * @param args The project root, the slug and the remote name of the module.
 * @returns The path of the written file.
 */
export function writeDevHostEntry({
  root,
  slug,
  remoteName,
}: Pick<IStartDevHostArgs, "root" | "slug" | "remoteName">): string {
  const directory = join(root, "node_modules", ".cache", "fundus-module-sdk");
  const file = join(directory, "devHost.js");
  const manifest = `${DEV_HOST_MODULE_PATH}${MODULE_ENTRY_FILE}`;
  mkdirSync(directory, { recursive: true });
  writeFileSync(
    file,
    [
      "// Written by defineModuleConfig of the module SDK: the page of the development host.",
      'import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";',
      "// The host provides a shared singleton to the module only when its page imports it.",
      ...Object.keys(devHostShared(root)).map((request) => `import ${JSON.stringify(request)};`),
      `import { mountDevHost } from ${JSON.stringify(`${MODULE_SDK_PACKAGE}/testing`)};`,
      `const name = ${JSON.stringify(remoteName)};`,
      `registerRemotes([{ name, entry: new URL(${JSON.stringify(manifest)}, location.href).href }]);`,
      `mountDevHost(document.getElementById("root"), {`,
      `  slug: ${JSON.stringify(slug)},`,
      `  load: () => loadRemote(${JSON.stringify(`${remoteName}/${MODULE_EXPOSE.slice(2)}`)}),`,
      "});",
      "",
    ].join("\n"),
  );
  return file;
}
