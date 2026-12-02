import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { readMessageCatalog } from "../localization/readMessageCatalog.ts";
import { requireOption } from "../requireOption.ts";

/** The languages every user-facing text exists in (ADR G-0011 §10). */
const LANGUAGES = ["en", "de"] as const;

/**
 * Registers the step of the localization feature: every message of the
 * service's catalogs exists, not empty, in English and German.
 */
export function defineLocalizationSteps(options: ContractStepsInput): void {
  Then("every message of the service's catalogs exists in English and German", function () {
    const directory = requireOption(options.messageCatalogs, "messageCatalogs");
    const catalogs = LANGUAGES.map((language) => ({
      language,
      messages: readMessageCatalog(directory, language),
    }));
    const keys = new Set(catalogs.flatMap(({ messages }) => [...messages.keys()]));
    ok(keys.size > 0, `The catalogs in ${directory} hold no message.`);
    const problems = [...keys].flatMap((key) =>
      catalogs
        .filter(({ messages }) => (messages.get(key) ?? "").trim() === "")
        .map(({ language }) => `${key} is missing or empty in ${language}`),
    );
    ok(problems.length === 0, `Messages not in every language:\n  ${problems.join("\n  ")}`);
  });
}
