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

const ROUTE = `export default defineHandler({
  middleware: [
    guard(() => {
      throw createError({ status: 403 });
    }),
  ],
  handler: async (event) => {
    const read = () => {
      throw createError({ status: 400 });
    };
    if (!event) throw createError({ status: 404 });
    return read();
  },
});
function helper() {
  throw new Error("forbidden: not the default export");
}
`;

void describe("fundus/no-throw", () => {
  void it("allows a throw directly in a hook of the plugin api in tooling/build only", () => {
    deepStrictEqual(reported("no-throw", "tooling/build/src/hooks.ts", HOOKS), [7, 12, 15]);
    deepStrictEqual(reported("no-throw", "tooling/build/src/services/hooks.ts", HOOKS), [7, 12, 15]);
  });

  void it("forbids the same throws outside tooling/build", () => {
    deepStrictEqual(reported("no-throw", "packages/x/src/hooks.ts", HOOKS), [3, 7, 12, 15]);
  });

  void it("allows a throw in a function written directly in the default export of a file of § 7.4", () => {
    deepStrictEqual(reported("no-throw", "service/src/routes/teams/[id].patch.ts", ROUTE), [9, 16]);
    deepStrictEqual(reported("no-throw", "service/src/commands/reset-access.ts", ROUTE), [9, 16]);
    deepStrictEqual(
      reported("no-throw", "service/src/modules/teams/services/route.ts", ROUTE),
      [4, 9, 11, 16],
    );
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

  void it("allows a module of a package to import another module of the package", () => {
    deepStrictEqual(
      reported("no-module-import", "packages/server-sdk/src/modules/billing/services/pay.ts", importsFrom(3)),
      [],
    );
  });

  void it("forbids a folder at the top of src other than the four to import a module", () => {
    deepStrictEqual(reported("no-module-import", "service/src/shared/x.ts", importsFrom(1)), [1, 2, 4]);
    deepStrictEqual(
      reported("no-module-import", "packages/server-sdk/src/services/x.ts", importsFrom(1)),
      [1, 2, 4],
    );
  });

  void it("allows routes, middleware, plugins, commands and files directly in src to import a module", () => {
    deepStrictEqual(reported("no-module-import", "service/src/routes/x.get.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/middleware/01.x.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/plugins/x.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/commands/x.ts", importsFrom(1)), []);
    deepStrictEqual(reported("no-module-import", "service/src/x.ts", importsFrom(0)), []);
  });
});

void describe("fundus/no-foreign-table", () => {
  /** A file of the module `billing` that names a table in each of its lines. */
  const NAMES_TABLES = [
    'const own = "billing_invoice";',
    'const other = sql`SELECT * FROM "platform"."access_role"`;',
    "// access_role in a comment",
    'const prefixed = "access_role_permission";',
    'const code = "access_denied";',
    "",
  ].join("\n");

  /** Writes the migrations and the folders of the modules `access` and `billing` of a service. */
  const writeService = (service: string): void => {
    for (const module of ["access", "billing"]) {
      mkdirSync(join(directory, service, "src", "modules", module), { recursive: true });
    }
    mkdirSync(join(directory, service, "migrations"), { recursive: true });
    writeFileSync(
      join(directory, service, "migrations", "0000_initial.sql"),
      [
        'CREATE TABLE "platform"."billing_invoice" (id uuid);',
        'CREATE TABLE IF NOT EXISTS "platform"."access_role" (id uuid);',
        'CREATE TABLE "access_role_permission" (id uuid);',
      ].join("\n"),
    );
  };

  void it("forbids a module to name the table of another module, in strings and SQL", () => {
    writeService("table-service");
    deepStrictEqual(
      reported("no-foreign-table", "table-service/src/modules/billing/repositories/x.ts", NAMES_TABLES),
      [2, 4],
    );
  });

  void it("allows a module its own tables and a folder outside the modules every table", () => {
    writeService("own-service");
    deepStrictEqual(
      reported("no-foreign-table", "own-service/src/modules/access/repositories/x.ts", NAMES_TABLES),
      [1],
    );
    deepStrictEqual(reported("no-foreign-table", "own-service/src/repositories/x.ts", NAMES_TABLES), []);
  });
});

/** Writes a `package.json` whose `exports` name `src/index.ts`, below the temporary folder. */
function writeManifest(path: string): void {
  const file = join(directory, path, "package.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ exports: { ".": "./src/index.ts" } }));
}

const ONE_EXPORT = (name: string): string => `export const ${name} = 1;\n`;

void describe("fundus/file-layout", () => {
  const ok = (path: string): void => deepStrictEqual(reported("file-layout", path, ONE_EXPORT("x")), []);
  const bad = (path: string): void => deepStrictEqual(reported("file-layout", path, ONE_EXPORT("x")), [1]);

  void it("allows the folders of the table in src/ and in a module, with no folder in them", () => {
    ok("service-x/src/services/createUser.ts");
    ok("service-x/src/modules/billing/repositories/insertInvoice.ts");
    ok("service-x/src/locales/pt-BR/common.ts");
    ok("service-x/src/generated/any/depth/file.ts");
    bad("service-x/src/shared/createUser.ts");
    bad("service-x/src/modules/billing/handlers/pay.ts");
    bad("service-x/src/services/users/createUser.ts");
    bad("service-x/src/modules/billing/pay.ts");
    bad("service-x/src/modules/billing/routes/pay.ts");
    bad("service-x/src/modules/Billing/services/pay.ts");
  });

  void it("allows middleware/, plugins/ and commands/ only in a service", () => {
    ok("service-x/src/plugins/application.ts");
    bad("package-x/src/plugins/application.ts");
  });

  void it("allows only errorHandler.ts, commands.ts, entry files and declarations directly in src/", () => {
    ok("service-x/src/errorHandler.ts");
    ok("service-x/src/commands.ts");
    ok("service-x/src/env.d.ts");
    bad("service-x/src/outboxConsumers.ts");
    bad("package-x/src/commands.ts");
    writeManifest("package-y");
    ok("package-y/src/index.ts");
  });

  void it("checks the names of routes, middleware, plugins and server commands", () => {
    ok("service-x/src/routes/users/[id].get.ts");
    ok("service-x/src/routes/index.post.ts");
    ok("service-x/src/routes/.well-known/jwks/[...path].get.ts");
    bad("service-x/src/routes/users/[...path].get.ts");
    bad("service-x/src/routes/_openapi/users.get.ts");
    bad("service-x/src/routes/users.put.ts");
    ok("service-x/src/middleware/01.requestId.ts");
    bad("service-x/src/middleware/requestId.ts");
    bad("service-x/src/plugins/start-up.ts");
    ok("service-x/src/commands/reset-owner-access.ts");
    bad("service-x/src/commands/resetOwnerAccess.ts");
    bad("service-x/src/commands/interfaces/ServerCommand.ts");
  });

  void it("allows a .d.ts file only directly in src/", () => {
    bad("service-x/src/interfaces/env.d.ts");
  });
});

void describe("fundus/one-export", () => {
  const lines = (path: string, source: string): number[] => reported("one-export", path, source);

  void it("requires one export named like the file", () => {
    deepStrictEqual(lines("service-x/src/services/createUser.ts", "export function createUser() {}\n"), []);
    deepStrictEqual(lines("service-x/src/interfaces/User.ts", "export interface User {}\n"), []);
    deepStrictEqual(lines("service-x/src/services/createUser.ts", "export const other = 1;\n"), [1]);
    deepStrictEqual(
      lines("service-x/src/services/two.ts", "export const two = 1;\nexport const b = 2;\n"),
      [1],
    );
    deepStrictEqual(lines("service-x/src/services/none.ts", "const none = 1;\n"), [1]);
  });

  void it("counts the overloads of a function as one export", () => {
    const overloads =
      "export function copy(value: string): string;\nexport function copy(value: number): number;\n" +
      "export function copy(value: string | number): string | number {\n  return value;\n}\n";
    deepStrictEqual(lines("service-x/src/services/copy.ts", overloads), []);
  });

  void it("forbids re-exports outside entry files", () => {
    deepStrictEqual(
      lines("service-x/src/modules/billing/index.ts", 'export { pay } from "./pay.ts";\n'),
      [1],
    );
    writeManifest("package-z");
    deepStrictEqual(lines("package-z/src/index.ts", 'export { pay } from "./pay.ts";\n'), []);
  });

  void it("allows only export { … } from statements in an entry file", () => {
    writeManifest("package-y");
    const reExports = 'export { pay } from "./pay.ts";\nexport type { Bill } from "./Bill.ts";\n';
    deepStrictEqual(lines("package-y/src/index.ts", reExports), []);
    deepStrictEqual(lines("package-y/src/index.ts", `${reExports}export * from "./all.ts";\n`), [3]);
    deepStrictEqual(lines("package-y/src/index.ts", `import { a } from "./a.ts";\n${reExports}`), [1]);
    deepStrictEqual(lines("package-y/src/index.ts", `${reExports}export const b = 1;\n`), [3]);
  });

  void it("requires one export default in routes, middleware, plugins, commands and errorHandler.ts", () => {
    const handler = "export default function handler() {}\n";
    deepStrictEqual(lines("service-x/src/routes/users.get.ts", handler), []);
    deepStrictEqual(lines("service-x/src/commands/reset-owner-access.ts", handler), []);
    deepStrictEqual(lines("service-x/src/errorHandler.ts", handler), []);
    deepStrictEqual(lines("service-x/src/plugins/application.ts", "export const application = 1;\n"), [1]);
  });

  void it("forbids an export in src/commands.ts", () => {
    deepStrictEqual(lines("service-x/src/commands.ts", "run();\n"), []);
    deepStrictEqual(lines("service-x/src/commands.ts", "export const commands = 1;\n"), [1]);
  });

  void it("allows components named after the file in components/", () => {
    const card = "export function Card() {}\nexport function CardHeader() {}\n";
    deepStrictEqual(lines("package-x/src/components/Card.tsx", card), []);
    deepStrictEqual(lines("package-x/src/services/Card.ts", card), [1]);
  });
});

void describe("fundus/module-state", () => {
  const lines = (path: string, source: string): number[] => reported("module-state", path, source);

  void it("forbids a module-level let or var, but not one inside a function", () => {
    const source = "let a = 1;\nvar b = 2;\nexport function f() {\n  let c = 3;\n  return c;\n}\n";
    deepStrictEqual(lines("service-x/src/services/f.ts", source), [1, 2]);
  });

  void it("allows literals, as const arrays and objects, functions and the listed definitions", () => {
    const source = [
      'import { z } from "zod";',
      'import { memoize } from "@fundusstack/platform-sdk/core";',
      'import { pgSchema } from "drizzle-orm/pg-core";',
      'import { handler } from "./handler.ts";',
      "const LIMIT = 5_000;",
      'const NAME = "platform";',
      "const NEGATIVE = -1;",
      'const METHODS = ["GET", "HEAD"] as const;',
      "const HANDLERS = { handler, nested: { size: 1 }, run: () => 1 } as const;",
      'const WITH_TYPE = { ...HANDLERS, type: "json" } as const;',
      'const ALL = [...METHODS, "POST"] as const;',
      "const double = (value: number): number => value * 2;",
      "const useClient = memoize(() => ({}));",
      "const userSchema = z.object({ id: z.string() }).strict();",
      "const adminSchema = userSchema.extend({ admin: z.boolean() });",
      'const platformSchema = pgSchema("platform");',
      'const user = platformSchema.table("user", {}).enableRLS();',
      "",
    ].join("\n");
    deepStrictEqual(lines("service-x/src/services/allowed.ts", source), []);
  });

  void it("forbids objects created at import, computed values and arrays or objects without as const", () => {
    const source = [
      "const PATHS = new Set(['/health']);",
      "const DAY_MS = 24 * 60 * 60 * 1000;",
      "const KINDS = ['a', 'b'];",
      "const columns = { name: table.name } as const;",
      "const encoder = new TextEncoder();",
      "const alias = other;",
      "const created = createClient();",
      "",
    ].join("\n");
    deepStrictEqual(lines("service-x/src/services/forbidden.ts", source), [1, 2, 3, 4, 5, 6, 7]);
  });

  void it("allows Playwright's extended test and members of an imported JSON module", () => {
    const allowed = [
      'import { test as base } from "playwright/test";',
      'import packageJson from "../package.json" with { type: "json" };',
      "export const test = base.extend({});",
      "export const VERSION = packageJson.version;",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/services/allowed.ts", allowed), []);
    const forbidden = [
      'import { other } from "./other.ts";',
      'import { test } from "vitest";',
      "const extended = test.extend({});",
      "const version = other.version;",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/services/forbidden.ts", forbidden), [3, 4]);
  });

  void it("allows Object.freeze of an array or object of literals, and nothing else frozen", () => {
    const source = [
      'const ACCEPT = Object.freeze({ accept: "application/json" } as const);',
      'const METHODS = Object.freeze(["GET", "HEAD"]);',
      "const STATE = Object.freeze(createState());",
      "const CLIENT = Object.freeze({ client: create() });",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/constants/frozen.ts", source), [3, 4]);
  });

  void it("allows the meta object and story objects in a stories file", () => {
    const source =
      "const meta = { title: 'Card' };\nexport default meta;\nexport const Plain = story({ args: {} });\n";
    deepStrictEqual(lines("package-x/src/components/Card.stories.tsx", source), []);
    deepStrictEqual(lines("package-x/src/components/Card.tsx", "const meta = { title: 'Card' };\n"), [1]);
  });
});

void describe("fundus/names", () => {
  const lines = (path: string, source: string): number[] => reported("names", path, source);

  void it("requires I<Name> for interfaces and type aliases, but not in an augmentation", () => {
    const source = [
      "export interface IUser {}",
      "export interface User {}",
      'export type Kind = "a" | "b";',
      'export type IKind = "a" | "b";',
      'declare module "h3" {',
      "  interface H3EventContext {}",
      "}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/interfaces/IUser.ts", source), [2, 3]);
  });

  void it("forbids the suffixes of arguments other than Args", () => {
    const source = [
      "export interface ICreateUserArgs {}",
      "export interface ICreateUserInput {}",
      "export interface IServerOptions {}",
      "export interface IListParams {}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/interfaces/ICreateUserArgs.ts", source), [2, 3, 4]);
  });

  void it("requires T<Name> for type parameters, but not for keys of mapped types or inferred types", () => {
    const source = [
      "export function first<TValue>(values: readonly TValue[]): TValue | undefined {",
      "  return values[0];",
      "}",
      "export function last<T>(values: readonly T[]): T | undefined {",
      "  return values.at(-1);",
      "}",
      "export type IKeys<TValue> = { [K in keyof TValue]: TValue[K] };",
      "export type IItem<TList> = TList extends readonly (infer U)[] ? U : never;",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/services/first.ts", source), [4]);
  });

  void it("requires UPPER_SNAKE_CASE for module-level constants of literals only", () => {
    const source = [
      'import { handler } from "./handler.ts";',
      "const MAX_RETRIES = 3;",
      "const maxRetries = 3;",
      'const methods = ["GET", "HEAD"] as const;',
      "const HANDLERS = { handler } as const;",
      "const handlers = { handler } as const;",
      "const double = (value: number): number => value * 2;",
      "export function f(): number {",
      "  const local = 3;",
      "  return local;",
      "}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/constants/MAX_RETRIES.ts", source), [3, 4, 6]);
  });

  void it("requires is, has, can or should for booleans whose type or value is written", () => {
    const source = [
      'import { z } from "zod";',
      "export interface IFlags {",
      "  readonly isEnabled: boolean;",
      "  readonly enabled?: boolean;",
      "  readonly granted: true;",
      "  readonly count: number;",
      "}",
      "export function f(isDone: boolean, done: boolean, value = false): void {",
      "  const hasItems = value === true;",
      "  const ready = !isDone;",
      "  const valid: boolean = done;",
      "  const total = 1 + 2;",
      "}",
      "export const flagsSchema = z.object({",
      "  canWrite: z.boolean(),",
      "  write: z.boolean().default(false),",
      '  "filter[enabled]": z.coerce.boolean(),',
      '  "filter[isEnabled]": z.stringbool(),',
      "});",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/services/f.ts", source), [4, 5, 8, 8, 10, 11, 16, 17]);
  });
});

void describe("fundus/types", () => {
  const lines = (path: string, source: string): number[] => reported("types", path, source);

  void it("allows only the kinds of type alias of § 7.7 (1)", () => {
    const source = [
      'import type { z } from "zod";',
      'export type IKind = "a" | "b";',
      "export type IBoth = IA & IB;",
      "export type IPair = readonly [string, number];",
      "export type IId = string;",
      "export type IUser = z.infer<typeof userSchema>;",
      'export type IName = Pick<IUser, "name">;',
      "export type IKey = keyof typeof KEYS;",
      "export type IRenamed = IUser;",
      "export type IHandler = (value: string) => void;",
      'export type IMember = IUser["name"];',
      "export type IOutput = z.output<typeof userSchema>;",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/interfaces/IKind.ts", source), [9, 10, 11, 12]);
  });

  void it("requires readonly properties and readonly arrays in interfaces and parameters", () => {
    const source = [
      "export interface IUser {",
      "  readonly id: string;",
      "  name: string;",
      "  readonly roles: string[];",
      "  readonly tags: readonly string[];",
      "  readonly pairs: Array<string>;",
      "  [key: string]: unknown;",
      "}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/interfaces/IUser.ts", source), [3, 4, 6, 7]);
    const parameters = [
      "export function f(values: string[], other: readonly string[]): string[] {",
      "  const local: string[] = [];",
      "  return [...values, ...other, ...local];",
      "}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/services/f.ts", parameters), [1]);
  });

  void it("requires interfaces and type aliases to lie in interfaces/, except in declarations", () => {
    const source = "export interface IUser {\n  readonly id: string;\n}\n";
    deepStrictEqual(lines("package-x/src/interfaces/IUser.ts", source), []);
    deepStrictEqual(lines("package-x/src/services/IUser.ts", source), [1]);
    deepStrictEqual(lines("package-x/src/env.d.ts", source), []);
  });
});

void describe("fundus/jsdoc", () => {
  const lines = (path: string, source: string): number[] => reported("jsdoc", path, source);

  void it("requires a JSDoc comment with a summary before every export with a declaration", () => {
    const source = [
      "/** The limit. */",
      "export const LIMIT = 1;",
      "// Not JSDoc.",
      "export const OTHER = 2;",
      "/** @deprecated */",
      "export const OLD = 3;",
      "export { LIMIT as MAX };",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/constants/LIMIT.ts", source), [4, 6]);
  });

  void it("requires @param for every parameter and @returns unless nothing is returned", () => {
    const source = [
      "/**",
      " * Adds.",
      " *",
      " * @param a - The first summand.",
      " * @param b - The second summand.",
      " * @returns The sum.",
      " */",
      "export function add(a: number, b = 1): number {",
      "  return a + b;",
      "}",
      "/**",
      " * Adds.",
      " *",
      " * @param a - The first summand.",
      " */",
      "export const sum = (a: number, ...rest: number[]): number => a + rest.length;",
      "/**",
      " * Logs.",
      " *",
      " * @param args - What to log.",
      " */",
      "export async function log({ text }: { readonly text: string }): Promise<void> {}",
      "/** Stops. */",
      "export function stop({ id }: { readonly id: string }): void {}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/services/add.ts", source), [16, 24]);
  });

  void it("documents an overloaded function on its signatures, not on its implementation", () => {
    const source = [
      "/**",
      " * Reads.",
      " *",
      " * @param id - Which record to read.",
      " * @returns The record.",
      " */",
      "export function read<T>(id: string): T;",
      "export function read(id: string): unknown {",
      "  return id;",
      "}",
      "export function write(id: string): void;",
      "export function write(id: string): void {}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/services/read.ts", source), [11]);
  });

  void it("requires a JSDoc comment before every property of an interface", () => {
    const source = [
      "/** A user. */",
      "export interface IUser {",
      "  /** The id. */",
      "  readonly id: string;",
      "  readonly name: string;",
      "  greet(): string;",
      "}",
      "",
    ].join("\n");
    deepStrictEqual(lines("package-x/src/interfaces/IUser.ts", source), [5, 6]);
  });
});

const RECORDING_MARKS = `import { FixedText } from "../../recording/components/FixedText.tsx";
export const marked = <b data-recording="fixed-text">{server.name}</b>;
export const spread = <b {...{ "data-recording": "fixed-text" }}>{server.name}</b>;
export const plain = <b data-record="x">{server.name}</b>;
`;

void describe("fundus/recording-marks", () => {
  void it("reports a mark that is set by hand", () => {
    deepStrictEqual(
      reported("recording-marks", "apps/app-x/src/components/Server.tsx", RECORDING_MARKS),
      [1, 2, 3],
    );
  });
  void it("allows them in the module that owns them", () => {
    deepStrictEqual(
      reported(
        "recording-marks",
        "packages/module-sdk/src/modules/recording/components/X.tsx",
        RECORDING_MARKS,
      ),
      [],
    );
  });
});
