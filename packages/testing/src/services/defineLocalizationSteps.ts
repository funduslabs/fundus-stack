import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import { readMessageCatalog } from "./readMessageCatalog.ts";
import { requireOption } from "./requireOption.ts";

/** The languages every user-facing text exists in. */
const LANGUAGES = ["en", "de"] as const;

/**
 * Registers the step of the localization feature: every message of the
 * service's catalogs exists, not empty, in English and German.
 *
 * @param options - The service's settings; `messageCatalogs` names the folder of its catalogs.
 */
export function defineLocalizationSteps(options: IContractSteps): void {
  Then("every message of the service's catalogs exists in English and German", function () {
    const option = requireOption(options.messageCatalogs, "messageCatalogs");
    if (!option.isOk) throw new Error(option.error.detail);
    const directory = option.value;
    const catalogs: { language: string; messages: Map<string, string> }[] = [];
    for (const language of LANGUAGES) {
      const messages = readMessageCatalog(directory, language);
      if (!messages.isOk) throw new Error(messages.error.detail);
      catalogs.push({ language, messages: messages.value });
    }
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
