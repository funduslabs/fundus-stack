/**
 * @file Run by `pnpm features:check` in `check:push`: every documented
 * status but `429` of every operation of `openapi/v1.json` and every event it lists
 * has a scenario tagged with it (policy 06 § 6.3 (5), 04 § 4.2 (2)), and
 * no tag names anything else. Reads the feature files only, so a missing
 * scenario fails without Docker. `pendingScenarioTags.json` lists the tags
 * no scenario carries yet, each with the reason; it only shrinks.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { findScenarioTagProblems } from "@fundusstack/testing-sdk/coverage";

const app = fileURLToPath(new URL("../", import.meta.url));
const document: unknown = JSON.parse(readFileSync(join(app, "openapi", "v1.json"), "utf8"));
const pending = JSON.parse(readFileSync(join(app, "scripts", "pendingScenarioTags.json"), "utf8")) as Record<
  string,
  string
>;
const features = readdirSync(join(app, "features"), { recursive: true, encoding: "utf8" })
  .filter((path) => path.endsWith(".feature"))
  .map((path) => ({
    path: relative(app, join(app, "features", path)),
    text: readFileSync(join(app, "features", path), "utf8"),
  }));

const problems = findScenarioTagProblems({ documents: [document], features, pending });
for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
