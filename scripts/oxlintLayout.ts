// The rules of 07 Code style on folders and files (§ 7.2 to § 7.4) for the oxlint plugin of oxlintPlugin.ts.
//
// fundus/file-layout: every file lies in a folder of the table of § 7.2 (2), allowed where it lies, with no folder
// in a folder of (3), folders in camelCase (1), only the files of § 7.3 (1) directly in `src/`, the suffixes of
// § 7.3 (2), and the names of routes, middleware, plugins and server commands of § 7.4 (1) to (5).
// fundus/one-export: one export named like the file (§ 7.3 (3)), entry files of only `export { … } from` and
// `export type { … } from` (§ 7.3 (6)), re-exports only in entry files (§ 7.3 (7)), one `export default` in the files
// of § 7.4 (6), and none in `src/commands.ts` (§ 7.4 (7)).

import { existsSync, readFileSync } from "node:fs";
import { posix } from "node:path";

type Node = { type: string; parent?: Node; [key: string]: unknown };
type Context = {
  filename: string;
  report: (problem: { node: Node; message: string }) => void;
};

/** Folders of § 7.2 (2) allowed in `src/` only of a service. */
const SERVICE_FOLDERS = new Set(["middleware", "plugins", "commands"]);
/** Folders of § 7.2 (2) allowed in `src/` and in `src/modules/<domain>/`. */
const SHARED_FOLDERS = new Set([
  "components",
  "providers",
  "hooks",
  "interfaces",
  "schemas",
  "services",
  "repositories",
  "tables",
  "clients",
  "errors",
  "constants",
  "extensionPoints",
  "events",
  "listeners",
  "config",
  "locales",
]);
/** Folders of § 7.2 (2) allowed in `src/` only. */
const SOURCE_FOLDERS = new Set(["modules", "routes", "generated"]);

const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;
/** A folder in `routes/` of a service (§ 7.4 (1)); `[...name]` only inside `.well-known/`. */
const ROUTE_FOLDER = /^(?:[a-z0-9-]+|\[[a-z][a-zA-Z0-9]*\]|\.well-known)$/;
const CATCH_ALL_SEGMENT = /^\[\.\.\.[a-z][a-zA-Z0-9]*\]$/;
/** The segment of a file in `routes/` of a service, before its method (§ 7.4 (2)). */
const ROUTE_SEGMENT = /^(?:[a-z0-9-]+|\[[a-z][a-zA-Z0-9]*\])$/;
const ROUTE_FILE = /^(.+)\.(?:get|post|patch|delete)\.ts$/;
const MIDDLEWARE_FILE = /^\d\d\.[a-z][a-zA-Z0-9]*\.ts$/;
const PLUGIN_FILE = /^[a-z][a-zA-Z0-9]*\.ts$/;
const COMMAND_FILE = /^[a-z0-9-]+\.ts$/;
/** A file name with one of the suffixes of § 7.3 (2) that may lie anywhere. */
const PLAIN_FILE = /^[^.]+\.(?:ts|tsx|stories\.tsx)$/;
const STORIES_FILE = /\.stories\.tsx$/;
const DECLARATION_FILE = /\.d\.ts$/;

/** Where a file lies: the folder of its deployable or package, and its path inside `src/` split into parts. */
interface SourceFile {
  readonly root: string;
  readonly parts: readonly string[];
  readonly isService: boolean;
}

/** The deployable or package of a file and its path inside `src/`, if it lies in a `src/`. */
function sourceFileOf(filename: string): SourceFile | undefined {
  const path = filename.replaceAll("\\", "/");
  const index = path.lastIndexOf("/src/");
  if (index === -1) return undefined;
  const root = path.slice(0, index);
  return {
    root,
    parts: path.slice(index + "/src/".length).split("/"),
    isService: posix.basename(root).startsWith("service-"),
  };
}

/** The entry files of § 7.3 (5): what the `exports` of the `package.json` point to in `src/`. */
function entryFilesOf(root: string): Set<string> {
  const manifest = posix.join(root, "package.json");
  if (!existsSync(manifest)) return new Set();
  const exports: unknown = JSON.parse(readFileSync(manifest, "utf8")).exports;
  const targets: string[] = [];
  const collect = (value: unknown): void => {
    if (typeof value === "string") targets.push(value);
    else if (typeof value === "object" && value !== null) Object.values(value).forEach(collect);
  };
  collect(exports);
  return new Set(
    targets
      .filter((target) => target.startsWith("./src/") && target.endsWith(".ts"))
      .map((target) => target.slice("./src/".length)),
  );
}

/** Why a file directly in `src/` breaks § 7.3 (1), if it does. */
function topFileProblem(file: SourceFile, name: string): string | undefined {
  if (DECLARATION_FILE.test(name) || entryFilesOf(file.root).has(name)) return undefined;
  if (file.isService && (name === "errorHandler.ts" || name === "commands.ts")) return undefined;
  return `Only entry files, errorHandler.ts and commands.ts of a service and *.d.ts files may lie directly in src/ (07 Code style § 7.3 (1)).`;
}

/** Why a file in `routes/` of a service breaks § 7.4 (1) or (2), if it does. */
function routeProblem(folders: readonly string[], name: string): string | undefined {
  const wellKnown = folders[0] === ".well-known";
  const badFolder = folders.find(
    (folder) => !ROUTE_FOLDER.test(folder) && !(wellKnown && CATCH_ALL_SEGMENT.test(folder)),
  );
  if (badFolder !== undefined) {
    return `The folder ${badFolder} in routes/ must be a path segment in kebab-case or [name] (07 Code style § 7.4 (1)).`;
  }
  const segment = ROUTE_FILE.exec(name)?.[1];
  const isSegment =
    segment !== undefined &&
    (segment === "index" || ROUTE_SEGMENT.test(segment) || (wellKnown && CATCH_ALL_SEGMENT.test(segment)));
  if (isSegment) return undefined;
  return `A file in routes/ must be named <segment>.<get|post|patch|delete>.ts (07 Code style § 7.4 (2)).`;
}

/** Why a file in a folder of § 7.4 (3) to (5) breaks its name rule, if it does. */
function serviceFileProblem(folder: string, name: string): string | undefined {
  if (folder === "middleware" && !MIDDLEWARE_FILE.test(name)) {
    return `A file in middleware/ must be named NN.<name>.ts (07 Code style § 7.4 (3)).`;
  }
  if (folder === "plugins" && !PLUGIN_FILE.test(name)) {
    return `A file in plugins/ must be named <name>.ts in camelCase (07 Code style § 7.4 (4)).`;
  }
  if (folder === "commands" && !COMMAND_FILE.test(name)) {
    return `A file in commands/ must be named <command>.ts in kebab-case (07 Code style § 7.4 (5)).`;
  }
  return undefined;
}

/** Why a file in a folder of the table of § 7.2 (2) at `folders` breaks § 7.2 or § 7.3 (2), if it does. */
function folderFileProblem(file: SourceFile, folders: readonly string[], name: string): string | undefined {
  const [folder = "", ...nested] = folders;
  if (folder === "generated") return undefined;
  if (folder === "locales") {
    return nested.length === 1
      ? undefined
      : `A file in locales/ must lie in one folder per language (§ 7.2 (2)).`;
  }
  if (nested.length > 0) return `The folder ${folder}/ must not contain a folder (07 Code style § 7.2 (3)).`;
  const serviceProblem = file.isService ? serviceFileProblem(folder, name) : undefined;
  if (serviceProblem !== undefined || (file.isService && SERVICE_FOLDERS.has(folder))) return serviceProblem;
  if (DECLARATION_FILE.test(name))
    return `A *.d.ts file must lie directly in src/ (07 Code style § 7.3 (2)).`;
  return PLAIN_FILE.test(name)
    ? undefined
    : `The file name ${name} has a suffix that § 7.3 (2) does not allow here.`;
}

/** Why the folder at the top of `src/` or of a module is not allowed there by § 7.2 (2), if it is not. */
function folderProblem(file: SourceFile, folder: string, inModule: boolean): string | undefined {
  const allowed =
    SHARED_FOLDERS.has(folder) ||
    (!inModule && (SOURCE_FOLDERS.has(folder) || (file.isService && SERVICE_FOLDERS.has(folder))));
  if (allowed) return undefined;
  const where = inModule ? "a module" : "src/";
  return `The folder ${folder}/ is not allowed in ${where} (07 Code style § 7.2 (2)).`;
}

/** Why the path of a file inside `src/` breaks § 7.2, § 7.3 (1) and (2) or § 7.4 (1) to (5), if it does. */
function layoutProblem(file: SourceFile): string | undefined {
  const name = file.parts.at(-1) ?? "";
  const folders = file.parts.slice(0, -1);
  if (folders.length === 0) return topFileProblem(file, name);
  const [top = ""] = folders;
  const topProblem = folderProblem(file, top, false);
  if (topProblem !== undefined) return topProblem;
  if (top === "routes" && file.isService) return routeProblem(folders.slice(1), name);
  if (top === "routes" || top === "generated") return undefined;
  if (top !== "modules") return folderFileProblem(file, folders, name);
  const [domain = "", folder, ...rest] = folders.slice(1);
  if (!CAMEL_CASE.test(domain))
    return `The folder ${domain}/ must be named in camelCase (07 Code style § 7.2 (1)).`;
  if (folder === undefined) return `A module must hold its files in the folders of § 7.2 (2), not directly.`;
  return folderProblem(file, folder, true) ?? folderFileProblem(file, [folder, ...rest], name);
}

/** The folders on the path of a file that § 7.2 (1) requires in camelCase and that are not. */
function badFolderName(file: SourceFile): string | undefined {
  const folders = file.parts.slice(0, -1);
  const [top] = folders;
  if (top === "generated" || (top === "routes" && file.isService)) return undefined;
  const checked = top === "locales" || folders[2] === "locales" ? folders.slice(0, -1) : folders;
  return checked.find((folder) => !CAMEL_CASE.test(folder));
}

export const fileLayout = {
  create(context: Context) {
    const file = sourceFileOf(context.filename);
    if (file === undefined) return {};
    return {
      Program(node: Node) {
        const badFolder = badFolderName(file);
        const message =
          badFolder === undefined
            ? layoutProblem(file)
            : `The folder ${badFolder}/ must be named in camelCase (07 Code style § 7.2 (1)).`;
        if (message !== undefined) context.report({ node, message });
      },
    };
  },
};

/** Whether a value is a node of the syntax tree. */
function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";
}

/** The child nodes under a key. */
function childrenOf(node: Node, key: string): Node[] {
  const value = node[key];
  return Array.isArray(value) ? value.filter(isNode) : [];
}

/** The name of an identifier or string literal node. */
function nameOfNode(node: unknown): string {
  if (!isNode(node)) return "";
  const value = node["name"] ?? node["value"];
  return typeof value === "string" ? value : "";
}

/** The names a statement of a file exports, `default` for an `export default`. */
function exportedNames(statement: Node): string[] {
  if (statement.type === "ExportDefaultDeclaration") return ["default"];
  if (statement.type !== "ExportNamedDeclaration") return [];
  const names = childrenOf(statement, "specifiers").map((specifier) => nameOfNode(specifier["exported"]));
  const declaration = statement["declaration"];
  if (!isNode(declaration)) return names;
  if (declaration.type === "VariableDeclaration") {
    return childrenOf(declaration, "declarations").map((declarator) => nameOfNode(declarator["id"]));
  }
  return [nameOfNode(declaration["id"])];
}

/** Whether a statement re-exports (`export … from`, `export *`). */
function isReExport(statement: Node): boolean {
  return (
    statement.type === "ExportAllDeclaration" ||
    (statement.type === "ExportNamedDeclaration" && statement["source"] != null)
  );
}

/** Whether a file is one of § 7.4 (2) to (6): a route, middleware, plugin or server command, or `errorHandler.ts`. */
function isServiceFile(file: SourceFile): boolean {
  const [top] = file.parts;
  if (!file.isService) return false;
  if (file.parts.length === 1) return top === "errorHandler.ts";
  if (top === "routes") return true;
  return file.parts.length === 2 && (top === "middleware" || top === "plugins" || top === "commands");
}

/** Why the exports of a file break § 7.3 (3), (7) or (10) or § 7.4 (6) or (7), if they do. */
function exportProblem(file: SourceFile, statements: readonly Node[]): string | undefined {
  const name = file.parts.at(-1) ?? "";
  if (statements.some(isReExport)) return `Only an entry file may re-export (07 Code style § 7.3 (7)).`;
  // The overload signatures of a function and its implementation export one name.
  const names = [...new Set(statements.flatMap(exportedNames))];
  if (file.isService && file.parts.length === 1 && name === "commands.ts") {
    return names.length === 0 ? undefined : `src/commands.ts must have no export (07 Code style § 7.4 (7)).`;
  }
  if (isServiceFile(file)) {
    return names.length === 1 && names[0] === "default"
      ? undefined
      : `This file must have exactly one export, an export default (07 Code style § 7.4 (6)).`;
  }
  const base = name.split(".")[0] ?? "";
  if (file.parts.includes("components") && names.includes(base) && names.every((it) => it.startsWith(base))) {
    return undefined;
  }
  if (names.length === 1 && names[0] === base) return undefined;
  return `This file must have exactly one export, named ${base} (07 Code style § 7.3 (3)).`;
}

/** Whether a statement of an entry file is an `export { … } from` or `export type { … } from` (§ 7.3 (6)). */
function isNamedReExport(statement: Node): boolean {
  return statement.type === "ExportNamedDeclaration" && statement["source"] != null;
}

export const oneExport = {
  create(context: Context) {
    const file = sourceFileOf(context.filename);
    if (file === undefined) return {};
    const name = file.parts.at(-1) ?? "";
    if (STORIES_FILE.test(name) || DECLARATION_FILE.test(name) || file.parts[0] === "generated") return {};
    if (file.parts.length === 1 && entryFilesOf(file.root).has(name)) {
      return {
        Program(node: Node) {
          const other = childrenOf(node, "body").find((statement) => !isNamedReExport(statement));
          if (other === undefined) return;
          const message = `An entry file may hold only export { … } from statements (07 Code style § 7.3 (6)).`;
          context.report({ node: other, message });
        },
      };
    }
    return {
      Program(node: Node) {
        const message = exportProblem(file, childrenOf(node, "body"));
        if (message !== undefined) context.report({ node, message });
      },
    };
  },
};
