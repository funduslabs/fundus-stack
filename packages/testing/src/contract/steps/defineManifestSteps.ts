import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { schemaFragmentProblemOf } from "@fundusstack/authz";
import { namespaceOf, validateManifest } from "@fundusstack/manifest";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { readServedManifest } from "../readServedManifest.ts";

/**
 * Registers the steps of the manifest and schema fragment features: the
 * served manifest validates, names the platform versions it needs, and its
 * SpiceDB fragment keeps every resource in its tenant (ADR G-0011 §7.4.6,
 * checked with `schemaFragmentProblemOf` of `@fundusstack/authz`, the check
 * the platform runs before it composes the schema).
 */
export function defineManifestSteps(options: ContractStepsInput): void {
  Then("the manifest the service serves is valid", async function (this: ExchangeWorld) {
    const manifest = await readServedManifest(this, options);
    if (!manifest.isOk) throw new Error(manifest.error.detail);
    const result = validateManifest(manifest.value);
    ok(result.isOk, result.isOk ? "" : result.error.message);
  });

  Then("the manifest requires a platform version", async function (this: ExchangeWorld) {
    const manifest = await readServedManifest(this, options);
    if (!manifest.isOk) throw new Error(manifest.error.detail);
    const result = validateManifest(manifest.value);
    ok(result.isOk, "The manifest is not valid.");
    const range = result.value.requiredPlatformVersion;
    ok(typeof range === "string" && range.trim() !== "", "The manifest has no requiredPlatformVersion.");
  });

  Then(
    "every definition of the manifest's schema fragment belongs to a tenant",
    async function (this: ExchangeWorld) {
      const manifest = await readServedManifest(this, options);
      if (!manifest.isOk) throw new Error(manifest.error.detail);
      const result = validateManifest(manifest.value);
      ok(result.isOk, "The manifest is not valid.");
      const problem = schemaFragmentProblemOf({
        namespace: namespaceOf(result.value.slug),
        fragment: result.value.schema,
      });
      ok(problem === undefined, `The schema fragment breaks ADR G-0011 §7.4.6: ${problem}`);
    },
  );
}
