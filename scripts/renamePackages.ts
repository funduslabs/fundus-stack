// Moves a repository from the 18 old packages of fundus-stack to the 4 that replace them: imports, `package.json`
// files, the catalog of `pnpm-workspace.yaml`, `extends` of `tsconfig.json` files and every other mention.
//
//   node scripts/renamePackages.ts [--packages platform-sdk,server-sdk] [--version ^0.84.0] [<directory>]
//
// --packages: only what moved into these packages; all by default.
// --version: the version of the four packages in the catalog, without its `^` where an entry had an exact version;
// without it, every entry keeps the version it had.
//
// It changes the files that git tracks below the directory, except lockfiles and changelogs, and leaves formatting
// to the formatter. Read the diff: a mention in a command, such as `pnpm --filter`, needs a package without a subpath.
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { PATHS, SPLITS } from "./packageNames.ts";

const SCOPE = "@fundusstack/";
const DEPENDENCY_FIELDS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];
const SKIPPED_FILES = new Set([
  "CHANGELOG.md",
  "pnpm-lock.yaml",
  "packageNames.ts",
  "renamePackages.ts",
  "renamePackages.test.ts",
]);
/** The paths that go on with the name of a file; any other is complete. */
const FOLDERS = new Set(["testing/contract", "testing/features", "tsconfig"]);
const BINARY_FILE = /\.(?:png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|wasm|pdf|tgz|gz|zip|bin)$/i;

const NEW_PACKAGES = new Set(Object.values(PATHS).map((path) => path.split("/")[0]));

/** Which moves apply, and the version of new catalog entries. */
export interface RenameOptions {
  /** The new packages, e.g. `platform-sdk`; all when absent. */
  readonly packages?: readonly string[] | undefined;
  readonly version?: string | undefined;
}

/** The package of a path below the scope: `server-sdk` of `server-sdk/http`. */
const packageOf = (path: string): string => path.split("/")[0] ?? path;

/** Whether a new path belongs to a package that is renamed now. */
function applies(target: string | undefined, options: RenameOptions): target is string {
  return (
    target !== undefined && (options.packages === undefined || options.packages.includes(packageOf(target)))
  );
}

/** The new path of an export of a split package, if it did not go where the rest of the package went. */
function splitTarget(path: string, name: string): string | undefined {
  return Object.entries(SPLITS[path] ?? {}).find(([, names]) => names.includes(name))?.[0];
}

/** The specifiers between the braces of an import or export. */
function specifiersOf(list: string): string[] {
  return list
    .split(",")
    .map((specifier) => specifier.trim())
    .filter(Boolean);
}

/** Splits every import and export of a package whose exports went to several paths into one per path. */
function renameSplitImports(text: string, options: RenameOptions): string {
  const statement = /^(import|export)( type)? \{([^}]*)\} from "@fundusstack\/([^"]+)";/gm;
  return text.replace(
    statement,
    (whole, keyword: string, type: string | undefined, list: string, path: string) => {
      if (SPLITS[path] === undefined) return whole;
      const groups = new Map<string, string[]>();
      for (const specifier of specifiersOf(list)) {
        const name =
          specifier
            .replace(/^type /, "")
            .split(" as ")[0]
            ?.trim() ?? "";
        const target = splitTarget(path, name);
        if (path === "testing" && target === undefined) {
          throw new Error(`${SCOPE}testing exports no ${name}; add it to scripts/packageNames.ts.`);
        }
        const chosen = target ?? PATHS[path];
        const next = applies(chosen, options) ? chosen : path;
        groups.set(next, [...(groups.get(next) ?? []), specifier]);
      }
      return [...groups]
        .map(([target, names]) => `${keyword}${type ?? ""} { ${names.join(", ")} } from "${SCOPE}${target}";`)
        .join("\n");
    },
  );
}

/** The last name in backticks shortly before a mention, as in "`signWebhook` of `@fundusstack/events-server`". */
function nameBefore(text: string, offset: number): string {
  const before = text.slice(Math.max(0, offset - 80), offset);
  return /`(\w+)(?:\([^`]*\))?`(?:\s|\*|\/)+(?:of|in|from)(?:\s|\*|\/)+`?$/.exec(before)?.[1] ?? "";
}

/** Replaces every other mention: whole-package imports, stylesheets, paths of features, comments and prose. */
function renameMentions(text: string, options: RenameOptions): string {
  const paths = Object.keys(PATHS).toSorted((left, right) => right.length - left.length);
  const escaped = paths.map((path) => path.replaceAll(".", "\\."));
  const mention = new RegExp(`${SCOPE}(${escaped.join("|")})(?![\\w@-])(?!\\.\\w)`, "g");
  return text.replace(mention, (whole, path: string, offset: number) => {
    const rest = text.slice(offset + whole.length);
    if (rest.startsWith("/") && !FOLDERS.has(path)) return whole;
    const target = splitTarget(path, nameBefore(text, offset)) ?? PATHS[path];
    return applies(target, options) ? `${SCOPE}${target}` : whole;
  });
}

/** The new package of an old one, for a dependency or a catalog entry. */
function newPackageOf(name: string, options: RenameOptions): string | undefined {
  if (!name.startsWith(SCOPE)) return undefined;
  const target = PATHS[name.slice(SCOPE.length)];
  return applies(target, options) ? `${SCOPE}${packageOf(target)}` : undefined;
}

/** Replaces the old packages in the dependency fields of a `package.json`, each new one named once. */
export function renameDependencies(text: string, options: RenameOptions = {}): string {
  const manifest = JSON.parse(text) as Record<string, unknown>;
  const shipped = new Set<string>();
  for (const field of DEPENDENCY_FIELDS) {
    const dependencies = manifest[field] as Record<string, string> | undefined;
    if (dependencies === undefined) continue;
    const renamed = new Map<string, string>();
    for (const [name, range] of Object.entries(dependencies)) {
      const next = newPackageOf(name, options) ?? name;
      const isRepeated = next === manifest["name"] || (field === "devDependencies" && shipped.has(next));
      if (!isRepeated && !renamed.has(next)) renamed.set(next, range);
      if (field === "dependencies") shipped.add(next);
    }
    // The manifest was parsed for this function alone.
    manifest[field] = Object.fromEntries([...renamed].toSorted(([left], [right]) => (left < right ? -1 : 1)));
  }
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** The version of a catalog entry: the new one, exact where the entry was exact. */
function catalogVersion(previous: string | undefined, version: string | undefined): string | undefined {
  if (version === undefined || previous === undefined) return previous;
  return /^\d/.test(previous) ? version.replace(/^\D+/, "") : version;
}

/** Replaces the old packages in the catalog of a `pnpm-workspace.yaml`, each new one named once. */
export function renameCatalog(text: string, options: RenameOptions = {}): string {
  const entry = /^\s+"(@fundusstack\/[^"]+)": (.+)$/;
  const seen = new Set<string>();
  // An entry that keeps its name wins over one that is renamed to it, e.g. the exact version of the module SDK.
  const kept = new Set(
    text.split("\n").flatMap((line) => {
      const name = entry.exec(line)?.[1];
      return name !== undefined && newPackageOf(name, options) === undefined ? [name] : [];
    }),
  );
  return text
    .split("\n")
    .flatMap((line) => {
      const [, name, version] = entry.exec(line) ?? [];
      const next = name === undefined ? undefined : newPackageOf(name, options);
      if (next === undefined) {
        const isNew = name !== undefined && NEW_PACKAGES.has(packageOf(name.slice(SCOPE.length)));
        return isNew ? [`  "${name}": ${catalogVersion(version, options.version)}`] : [line];
      }
      if (seen.has(next) || kept.has(next)) return [];
      seen.add(next);
      return [`  "${next}": ${catalogVersion(version, options.version)}`];
    })
    .join("\n");
}

/** Replaces every import path and mention of an old package in the text of a file. */
export function renameImports(text: string, options: RenameOptions = {}): string {
  return renameMentions(renameSplitImports(text, options), options);
}

/** The new content of a file, by its name. */
function renamed(path: string, text: string, options: RenameOptions): string {
  if (basename(path) === "package.json") return renameImports(renameDependencies(text, options), options);
  if (basename(path) === "pnpm-workspace.yaml") return renameImports(renameCatalog(text, options), options);
  return renameImports(text, options);
}

function main(): void {
  const { values, positionals } = parseArgs({
    options: { packages: { type: "string" }, version: { type: "string" } },
    allowPositionals: true,
  });
  const directory = resolve(positionals[0] ?? ".");
  const options = { packages: values.packages?.split(","), version: values.version };
  const files = execFileSync(
    "git",
    ["-C", directory, "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    {
      encoding: "utf8",
      maxBuffer: 2 ** 28,
    },
  ).split("\0");
  let changed = 0;
  for (const file of new Set(files)) {
    const path = join(directory, file);
    if (file === "" || SKIPPED_FILES.has(basename(file)) || BINARY_FILE.test(file)) continue;
    if (!existsSync(path) || !lstatSync(path).isFile()) continue;
    const text = readFileSync(path, "utf8");
    if (!text.includes(SCOPE)) continue;
    const next = renamed(path, text, options);
    if (next === text) continue;
    writeFileSync(path, next);
    changed += 1;
  }
  console.log(`${changed} files changed. Install the dependencies and run the formatter.`);
}

if (import.meta.main) main();
