/**
 * @file Run by `pnpm features:check` in `check:push`: every documented status of every operation of
 * `openapi/v1.json` has a scenario tagged with it (policy 06 § 6.3 (5), 04 § 4.2 (2)), and no tag names
 * anything else. Reads the feature files only, so a missing scenario fails without Docker.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { findScenarioTagProblems } from "@fundusstack/testing-sdk/coverage";

const service = fileURLToPath(new URL("../", import.meta.url));
const document: unknown = JSON.parse(readFileSync(join(service, "openapi", "v1.json"), "utf8"));
const features = readdirSync(join(service, "features"), { recursive: true, encoding: "utf8" })
  .filter((path) => path.endsWith(".feature"))
  .map((path) => ({
    path: relative(service, join(service, "features", path)),
    text: readFileSync(join(service, "features", path), "utf8"),
  }));

const problems = findScenarioTagProblems({ documents: [document], features, pending: {} });
for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
