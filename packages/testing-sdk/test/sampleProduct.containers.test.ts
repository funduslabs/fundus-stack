/**
 * @file Runs the generic steps, the fake platform steps and the contract
 * test suite with Cucumber against the sample product "notes", which runs
 * against the fake platform as every product does. The features in
 * `features/` are fixtures for the exported steps; the contract features
 * are read through the package's `exports`, as a service reads them.
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { loadConfiguration, runCucumber } from "@cucumber/cucumber/api";
import { checkContractCoverage } from "@fundusstack/testing-sdk/contract";
import { resetCoverage } from "@fundusstack/testing-sdk/coverage";
import { expect, it } from "vitest";
import { coverageDirectory } from "./support/coverageDirectory.ts";

/** Containers, the sample product and every scenario, on a cold Docker. */
const RUN_TIMEOUT_MS = 600_000;

/** The contract features the sample product runs. */
const CONTRACT_FEATURES = [
  "authentication",
  "dataIsolation",
  "deletion",
  "events",
  "localization",
  "manifest",
  "system",
  "webhooks",
];

const packageDirectory = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);

it(
  "runs the features and the contract tests of the sample product",
  async () => {
    resetCoverage(coverageDirectory);
    const environment = { cwd: packageDirectory };
    const { runConfiguration } = await loadConfiguration(
      {
        file: false,
        provided: {
          paths: [
            "test/features/**/*.feature",
            ...CONTRACT_FEATURES.map((name) =>
              require.resolve(`@fundusstack/testing-sdk/contract/${name}.feature`),
            ),
          ],
          import: ["test/support/hooks.ts", "test/steps/**/*.ts"],
          format: ["progress"],
          strict: true,
        },
      },
      environment,
    );
    const { success } = await runCucumber(runConfiguration, environment);
    expect(success).toBe(true);
    expect(checkContractCoverage({ coverageDirectory }).hasPassed).toBe(true);
  },
  RUN_TIMEOUT_MS,
);
