import { MODULE_EXPOSE } from "../constants/MODULE_EXPOSE.ts";
import type { IManifestExpectation } from "../interfaces/IManifestExpectation.ts";
import { fieldOf } from "../../../services/fieldOf.ts";

/**
 * Checks the emitted `mf-manifest.json` against what the preset fixes: the
 * remote name, addresses relative to the entry (`publicPath` `auto`), only
 * `./module` exposed and only the singletons shared, in their versions.
 * @param manifest The parsed `mf-manifest.json`.
 * @param expected The remote name and the shared singletons.
 * @returns The violations, empty for a manifest as fixed.
 */
export function manifestViolations(manifest: unknown, expected: IManifestExpectation): string[] {
  const document = typeof manifest === "object" && manifest !== null ? manifest : {};
  const name = fieldOf(document, "name");
  const metaData = fieldOf(document, "metaData");
  const publicPath =
    typeof metaData === "object" && metaData !== null ? fieldOf(metaData, "publicPath") : undefined;
  const exposed = listOf(fieldOf(document, "exposes")).map((expose) => String(fieldOf(expose, "path")));
  return [
    ...(name === expected.name ? [] : [`name is ${String(name)}, expected ${expected.name}`]),
    ...(publicPath === "auto" ? [] : [`publicPath is ${String(publicPath)}, expected auto`]),
    ...(exposed.length === 1 && exposed[0] === MODULE_EXPOSE
      ? []
      : [`exposes ${exposed.join(", ") || "nothing"}, expected only ${MODULE_EXPOSE}`]),
    ...listOf(fieldOf(document, "shared")).flatMap((entry) => sharedViolations(entry, expected)),
  ];
}

/** The objects in `value`, empty when it is not a list. */
function listOf(value: unknown): object[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry: unknown): entry is object => typeof entry === "object" && entry !== null);
}

/** Why one shared entry of the manifest is not a singleton of the module contract in its version. */
function sharedViolations(entry: object, expected: IManifestExpectation): string[] {
  const name = String(fieldOf(entry, "name"));
  const fixed = expected.shared[name];
  if (fixed === undefined) return [`${name} is shared but is not a singleton of the module contract`];
  const singleton = fieldOf(entry, "singleton");
  const requiredVersion = fieldOf(entry, "requiredVersion");
  if (singleton === true && requiredVersion === fixed.requiredVersion) return [];
  return [
    `${name} is shared as singleton ${String(singleton)} with ${String(requiredVersion)}, expected ${fixed.requiredVersion}`,
  ];
}
