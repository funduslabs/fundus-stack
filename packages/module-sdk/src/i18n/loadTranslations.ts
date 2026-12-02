import { FundusError } from "@funduslabs/core";
import type {
  ModuleTranslations,
  TranslationResource,
  TranslationSource,
} from "../interfaces/ModuleRoutes.ts";
import type { Language } from "../languages.ts";

/** Loads the resources of `language` and of English, the fallback. */
export async function loadTranslations(
  translations: ModuleTranslations,
  language: Language,
): Promise<Partial<Record<Language, TranslationResource>>> {
  const languages: readonly Language[] = language === "en" ? ["en"] : ["en", language];
  const loaded = await Promise.all(languages.map((each) => loadSource(translations[each], each)));
  return Object.fromEntries(languages.map((each, index) => [each, loaded[index]]));
}

async function loadSource(source: TranslationSource, language: Language): Promise<TranslationResource> {
  const value: unknown = typeof source === "function" ? await source() : source;
  const resource =
    typeof value === "object" && value !== null && "default" in value && typeof value.default === "object"
      ? value.default
      : value;
  if (typeof resource !== "object" || resource === null) {
    throw new FundusError("invalid_config", `The translations in "${language}" are not an object.`);
  }
  return resource as TranslationResource;
}
