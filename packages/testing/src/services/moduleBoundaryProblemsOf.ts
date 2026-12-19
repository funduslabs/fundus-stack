import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import type { IModuleBoundaryProblemsOfArgs } from "../interfaces/IModuleBoundaryProblemsOfArgs.ts";
import { listSourceFiles } from "./listSourceFiles.ts";

/** Relative static, side-effect and dynamic imports and re-exports of a source file. */
const IMPORT_PATTERN =
  /(?:import|export)\b[^;'"`]*?from\s*["'](\.[^"']+)["']|\bimport\s*["'](\.[^"']+)["']|\bimport\s*\(\s*["'](\.[^"']+)["']\s*\)/gu;

/** Block and line comments, which may name any table. */
const COMMENT_PATTERN = /\/\*[\s\S]*?\*\/|(?<![:"'`])\/\/[^\n]*/gu;

/**
 * Where a service's internal modules reach into each other (ADR G-0011:
 * modules own their tables and use each other only through their
 * exported API): a relative import of another module's file other than
 * its `index.ts`, or the name of another module's table (in SQL or a
 * Drizzle definition) in a module's source, comments left out. A table belongs to the module whose name, with `_`, prefixes it.
 */
export function moduleBoundaryProblemsOf(input: IModuleBoundaryProblemsOfArgs): string[] {
  const root = resolve(input.directory);
  const modules = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const ownerOf = (table: string): string | undefined =>
    modules
      .filter((module) => table.startsWith(`${module}_`))
      .toSorted((left, right) => right.length - left.length)[0];
  const problems: string[] = [];
  for (const module of modules) {
    const foreignTables = input.tables.filter((table) => {
      const owner = ownerOf(table);
      return owner !== undefined && owner !== module;
    });
    for (const file of listSourceFiles(join(root, module))) {
      const code = readFileSync(file, "utf8").replaceAll(COMMENT_PATTERN, " ");
      const name = relative(root, file);
      for (const match of code.matchAll(IMPORT_PATTERN)) {
        const target = resolve(dirname(file), match[1] ?? match[2] ?? match[3] ?? "");
        const [targetModule, ...rest] = relative(root, target).split(sep);
        if (targetModule === undefined || targetModule === module || targetModule.startsWith("..")) continue;
        if (!modules.includes(targetModule) || rest.join("/") === "index.ts") continue;
        problems.push(`${name} imports ${relative(root, target)}; use ${targetModule}/index.ts`);
      }
      for (const table of foreignTables) {
        if (new RegExp(`\\b${table}\\b`, "u").test(code)) {
          problems.push(`${name} names the table ${table} of the module ${ownerOf(table)}`);
        }
      }
    }
  }
  return problems;
}
