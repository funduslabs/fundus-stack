import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { readTableSecurity } from "../database/readTableSecurity.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { moduleBoundaryProblemsOf } from "../modules/moduleBoundaryProblemsOf.ts";
import { requireOption } from "../requireOption.ts";

/**
 * Registers the step of the module boundary feature, a lint rule run as a
 * `Then` step (ADR G-0013 §3.8): no internal module imports another
 * module's files other than its `index.ts` or names another module's
 * tables, which are read from the service's schema.
 */
export function defineModuleSteps(options: ContractStepsInput): void {
  Then(
    "no internal module reaches into the files or tables of another",
    async function (this: ExchangeWorld) {
      const modules = requireOption(options.modules, "modules");
      if (!modules.isOk) throw new Error(modules.error.detail);
      const databaseOption = requireOption(options.database, "database");
      if (!databaseOption.isOk) throw new Error(databaseOption.error.detail);
      const database = databaseOption.value(this);
      const tables = (await readTableSecurity(database.url, database.schema)).map((table) => table.name);
      const problems = moduleBoundaryProblemsOf({ directory: modules.value.directory, tables });
      ok(problems.length === 0, `Modules reach into each other:\n  ${problems.join("\n  ")}`);
    },
  );
}
