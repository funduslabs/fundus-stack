// The oxlint rules of 07 Code style that oxlint does not ship (§ 7.16), as a JS plugin.
//
// fundus/no-throw: a `throw` only in the places of § 7.10 (2), among them a callback passed directly to a
// hook of the build tool's plugin API in tooling/build.
// fundus/catch-returns-err: every `catch` block and `.catch` callback returns `err(…)`, or, in a place of
// § 7.10 (2), throws (§ 7.10 (3)).
// fundus/no-module-import: no file in `src/modules/<a>/` of a deployable or an extension imports a file in
// `src/modules/<b>/`, and no file in a folder at the top of any `src/` other than `modules/`, `routes/`,
// `middleware/`, `plugins/` and `commands/` imports a file in `src/modules/` (§ 7.8 (4) and (5)).
// fundus/no-foreign-table: no string in `src/modules/<a>/` names a table of the module `<b>`, a table that the
// service's `migrations/*.sql` create and whose name starts with `<b>_` (§ 7.8 (4)).
// fundus/file-layout and fundus/one-export: the folders and files of § 7.2 to § 7.4, in oxlintLayout.ts.
// fundus/module-state: module-level let, var and const of § 7.12 (1) and (2), in oxlintModuleState.ts.
// fundus/names and fundus/types: the names of § 7.6 (1) and (3) and the types of § 7.7 (1) and (3), in oxlintNames.ts.
// fundus/recording-marks: only the SDK's module `recording` sets the marks for recordings of the screen, which
// takes the text of a fixed text from the translations by its key.
// fundus/jsdoc: the documentation comments of § 7.13, in oxlintJsdoc.ts.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { jsdoc } from "./oxlintJsdoc.ts";
import { fileLayout, oneExport } from "./oxlintLayout.ts";
import { moduleState } from "./oxlintModuleState.ts";
import { names, types } from "./oxlintNames.ts";

type Node = { type: string; parent?: Node; [key: string]: unknown };
type Context = {
  filename: string;
  report: (problem: { node: Node; message: string }) => void;
};

/** Functions that TanStack Query runs and that fail by throwing. */
const QUERY_FUNCTIONS = new Set(["queryFn", "mutationFn"]);
/** Cucumber functions whose step definitions and hooks fail their scenario by throwing. */
const CUCUMBER_FUNCTIONS = new Set([
  "Given",
  "When",
  "Then",
  "Before",
  "After",
  "BeforeAll",
  "AfterAll",
  "BeforeStep",
  "AfterStep",
]);
/** Files of the build tooling, whose plugin hooks fail a build by throwing (§ 7.10 (2)). */
const BUILD_TOOLING_FILE = /\/tooling\/build\/src\/.+\.ts$/;
/** Hooks of the plugin API of Rsbuild: `api.on…` and `api.modify…`. */
const BUILD_HOOK = /^(?:on|modify)[A-Z]/;
/** Files of § 7.4, whose default export may throw. */
const SERVICE_FILE =
  /\/src\/(?:routes\/.+\.(?:get|post|patch|delete)\.ts|middleware\/\d\d\.[a-zA-Z0-9]+\.ts|plugins\/[a-zA-Z0-9]+\.ts|commands\/[a-z0-9-]+\.ts|errorHandler\.ts)$/;
/** Nodes between the default export of a file of § 7.4 and a function written directly in it (`defineHandler({ handler })`). */
const DEFAULT_EXPORT_PARTS = new Set([
  "CallExpression",
  "ObjectExpression",
  "Property",
  "ArrayExpression",
  "SpreadElement",
]);

const FUNCTIONS = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);

/** The nearest function that contains a node. */
function enclosingFunction(node: Node): Node | undefined {
  let current = node.parent;
  while (current !== undefined && current !== null && !FUNCTIONS.has(current.type)) current = current.parent;
  return current ?? undefined;
}

/** Whether a value is a node of the syntax tree. */
function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";
}

/** The child node under a key. */
function childOf(node: Node, key: string): Node | undefined {
  const value = node[key];
  return isNode(value) ? value : undefined;
}

/** The child nodes under a key. */
function childrenOf(node: Node, key: string): Node[] {
  const value = node[key];
  return Array.isArray(value) ? value.filter(isNode) : [];
}

/** The name of a property key or of a called function, if it is a plain identifier. */
function nameOf(node: Node | undefined): string | undefined {
  const name = node?.type === "Identifier" ? node["name"] : undefined;
  return typeof name === "string" ? name : undefined;
}

/** Whether a function is the callback passed directly to a hook of the build tool's plugin API (`api.onBeforeCreateCompiler(…)`). */
function isBuildHook(parent: Node, filename: string): boolean {
  if (!BUILD_TOOLING_FILE.test(filename)) return false;
  const callee = childOf(parent, "callee");
  if (callee?.type !== "MemberExpression") return false;
  return (
    nameOf(childOf(callee, "object")) === "api" && BUILD_HOOK.test(nameOf(childOf(callee, "property")) ?? "")
  );
}

/** Whether a function is one of the places of § 7.10 (2). */
function isThrowingPlace(fn: Node, filename: string): boolean {
  const parent = fn.parent;
  if (parent === undefined) return false;
  if (parent.type === "MethodDefinition") return true;
  if (parent.type === "Property" && QUERY_FUNCTIONS.has(nameOf(childOf(parent, "key")) ?? "")) return true;
  const path = filename.replaceAll("\\", "/");
  if (parent.type === "CallExpression" && childrenOf(parent, "arguments").includes(fn)) {
    if (CUCUMBER_FUNCTIONS.has(nameOf(childOf(parent, "callee")) ?? "") || isBuildHook(parent, path))
      return true;
  }
  return SERVICE_FILE.test(path) && isInDefaultExport(fn);
}

/**
 * Whether a function is written directly in the default export, not inside another function:
 * `export default defineEventHandler(async (event) => { … })` or `defineHandler({ handler: … })`.
 */
function isInDefaultExport(fn: Node): boolean {
  let current = fn.parent;
  while (current !== undefined && DEFAULT_EXPORT_PARTS.has(current.type)) current = current.parent;
  return current?.type === "ExportDefaultDeclaration";
}

/** Whether a node is the call `err(…)`. */
function isErrCall(node: Node | undefined): boolean {
  return node?.type === "CallExpression" && nameOf(childOf(node, "callee")) === "err";
}

/** Whether a block returns `err(…)` or, where that is allowed, throws, as one of its own statements. */
function endsAllowed(block: Node, mayThrow: boolean): boolean {
  return childrenOf(block, "body").some(
    (statement) =>
      (statement.type === "ReturnStatement" && isErrCall(childOf(statement, "argument"))) ||
      (mayThrow && statement.type === "ThrowStatement"),
  );
}

/** Whether the function of a node is a place of § 7.10 (2). */
function mayThrowAt(node: Node, filename: string): boolean {
  const fn = enclosingFunction(node);
  return fn !== undefined && isThrowingPlace(fn, filename);
}

const noThrow = {
  create(context: Context) {
    return {
      ThrowStatement(node: Node) {
        if (mayThrowAt(node, context.filename)) return;
        context.report({
          node,
          message: "Return err(…) instead of throwing (07 Code style § 7.10).",
        });
      },
    };
  },
};

const catchReturnsErr = {
  create(context: Context) {
    const message = "A catch must return err(…) (07 Code style § 7.10 (3)).";
    return {
      CatchClause(node: Node) {
        const body = childOf(node, "body");
        if (body === undefined || !endsAllowed(body, mayThrowAt(node, context.filename))) {
          context.report({ node, message });
        }
      },
      CallExpression(node: Node) {
        const callee = childOf(node, "callee");
        if (callee?.type !== "MemberExpression" || nameOf(childOf(callee, "property")) !== "catch") return;
        const callback = childrenOf(node, "arguments")[0];
        if (callback === undefined) return;
        if (nameOf(callback) === "err") return;
        if (!FUNCTIONS.has(callback.type)) return context.report({ node, message });
        const body = childOf(callback, "body");
        const allowed =
          body?.type === "BlockStatement"
            ? endsAllowed(body, mayThrowAt(node, context.filename))
            : isErrCall(body);
        if (!allowed) context.report({ node, message });
      },
    };
  },
};

/** Top folders of `src/` whose files may import a file in `src/modules/` (§ 7.8 (5)). */
const COMBINING_FOLDERS = new Set(["modules", "routes", "middleware", "plugins", "commands"]);

/** The path of a file inside the `src/` of its deployable or package, split into folders and file name. */
function partsInSource(path: string): string[] | undefined {
  const index = path.lastIndexOf("/src/");
  return index === -1 ? undefined : path.slice(index + "/src/".length).split("/");
}

/** The module (`src/modules/<domain>/`) a path inside `src/` lies in. */
function moduleOf(parts: string[]): string | undefined {
  return parts[0] === "modules" && parts.length > 1 ? parts[1] : undefined;
}

/** A file in the `src/` of a package or tooling package, whose modules may import each other (§ 7.8 (4)). */
const PACKAGE_FILE = /(?:^|\/)(?:packages|tooling)\/[^/]+\/src\//;

/** Why an import from one path inside `src/` of a file at another breaks § 7.8 (4) or (5). */
function moduleImportProblem(from: string[], to: string[], isPackage: boolean): string | undefined {
  const target = moduleOf(to);
  if (target === undefined) return undefined;
  const source = moduleOf(from);
  if (source === undefined) {
    if (from.length < 2 || COMBINING_FOLDERS.has(from[0] ?? "")) return undefined;
    return `Only modules/, routes/, middleware/, plugins/ and commands/ may import from src/modules/ (07 Code style § 7.8 (5)).`;
  }
  if (source === target || isPackage) return undefined;
  return `The module ${source} must not import from the module ${target} (07 Code style § 7.8 (4)).`;
}

const IMPORT_NODES = [
  "ImportDeclaration",
  "ExportNamedDeclaration",
  "ExportAllDeclaration",
  "ImportExpression",
];

const noModuleImport = {
  create(context: Context) {
    const filename = context.filename.replaceAll("\\", "/");
    const from = partsInSource(filename);
    if (from === undefined) return {};
    const check = (node: Node) => {
      const source = childOf(node, "source");
      const value = source?.type === "Literal" ? source["value"] : undefined;
      if (typeof value !== "string" || !value.startsWith(".")) return;
      const to = partsInSource(posix.join(posix.dirname(filename), value));
      const message =
        to === undefined ? undefined : moduleImportProblem(from, to, PACKAGE_FILE.test(filename));
      if (source !== undefined && message !== undefined) context.report({ node: source, message });
    };
    return Object.fromEntries(IMPORT_NODES.map((type) => [type, check]));
  },
};

/** A table that a migration creates, with or without its schema. */
const CREATE_TABLE = /CREATE TABLE (?:IF NOT EXISTS )?(?:"\w+"\.)?"(\w+)"/g;

/** The tables that the migrations of a service create, by the service's folder. */
const tablesOfService = new Map<string, string[]>();

/** The tables that the `.sql` files in `migrations/` of a service create. */
function tablesOf(service: string): string[] {
  const known = tablesOfService.get(service);
  if (known !== undefined) return known;
  const folder = posix.join(service, "migrations");
  const files = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".sql")) : [];
  const tables = files.flatMap((name) =>
    [...readFileSync(posix.join(folder, name), "utf8").matchAll(CREATE_TABLE)].map((match) => match[1] ?? ""),
  );
  tablesOfService.set(service, tables);
  return tables;
}

/** The module that owns a table: the longest module name that, with `_`, prefixes it. */
function ownerOf(table: string, modules: string[]): string | undefined {
  return modules
    .filter((module) => table.startsWith(`${module}_`))
    .toSorted((left, right) => right.length - left.length)[0];
}

const noForeignTable = {
  create(context: Context) {
    const filename = context.filename.replaceAll("\\", "/");
    const parts = partsInSource(filename);
    const source = parts === undefined ? undefined : moduleOf(parts);
    if (source === undefined) return {};
    const service = filename.slice(0, filename.lastIndexOf("/src/"));
    const modulesFolder = posix.join(service, "src", "modules");
    const modules = readdirSync(modulesFolder, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    const foreign = tablesOf(service)
      .map((table) => ({ table, owner: ownerOf(table, modules) }))
      .filter((entry) => entry.owner !== undefined && entry.owner !== source)
      .map((entry) => ({ ...entry, pattern: new RegExp(`\\b${entry.table}\\b`) }));
    if (foreign.length === 0) return {};
    const check = (node: Node, text: unknown) => {
      if (typeof text !== "string") return;
      for (const { table, owner, pattern } of foreign) {
        if (!pattern.test(text)) continue;
        const message = `The module ${source} must not name the table ${table} of the module ${owner}; use its index.ts (07 Code style § 7.8 (4)).`;
        context.report({ node, message });
      }
    };
    return {
      Literal: (node: Node) => check(node, node["value"]),
      TemplateElement: (node: Node) => {
        const value = node["value"];
        check(node, typeof value === "object" && value !== null && "raw" in value ? value.raw : undefined);
      },
    };
  },
};

/** The module that owns the marks for recordings of the screen. */
const RECORDING_MODULE = /\/packages\/module-sdk\/src\/modules\/recording\//;
/** The attribute of the marks and the component that sets the one for fixed texts. */
const RECORDING_MARK = /data-recording|\/FixedText\.tsx$/;

const recordingMarks = {
  create(context: Context) {
    if (RECORDING_MODULE.test(context.filename.replaceAll("\\", "/"))) return {};
    const check = (node: Node, text: unknown) => {
      if (typeof text !== "string" || !RECORDING_MARK.test(text)) return;
      const message =
        "Only createFixedText and NeverRecord of @fundusstack/module-sdk set a mark for recordings, so that no value of the API becomes readable.";
      context.report({ node, message });
    };
    return {
      JSXIdentifier: (node: Node) => check(node, node["name"]),
      Literal: (node: Node) => check(node, node["value"]),
      TemplateElement: (node: Node) => {
        const value = node["value"];
        check(node, typeof value === "object" && value !== null && "raw" in value ? value.raw : undefined);
      },
    };
  },
};

export default {
  meta: { name: "fundus" },
  rules: {
    "no-throw": noThrow,
    "catch-returns-err": catchReturnsErr,
    "no-module-import": noModuleImport,
    "no-foreign-table": noForeignTable,
    "file-layout": fileLayout,
    "one-export": oneExport,
    "module-state": moduleState,
    "recording-marks": recordingMarks,
    names,
    types,
    jsdoc,
  },
};
