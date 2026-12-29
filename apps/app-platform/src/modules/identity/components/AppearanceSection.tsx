import { isLanguage } from "@fundusstack/module-sdk";
import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { isThemeChoice } from "../../../services/isThemeChoice.ts";
import { useChoosePreferences } from "../hooks/useChoosePreferences.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { ChoiceControl } from "./ChoiceControl.tsx";

/**
 * The language and theme of the console. A change applies at once to the
 * console and every module, without a reload, is kept in this browser and
 * is saved on the account, from where every browser takes it at sign-in.
 *
 * @returns The section with both choices.
 */
export function AppearanceSection(): JSX.Element {
  const t = useIdentityText();
  const { preferences } = useHost();
  const choose = useChoosePreferences();
  function handleLanguageChange(value: string): void {
    if (isLanguage(value)) choose({ language: value });
  }
  function handleThemeChange(value: string): void {
    if (isThemeChoice(value)) choose({ theme: value });
  }
  return (
    <PageSection title={t.fixed("appearanceTitle")} description={t.fixed("appearanceDescription")}>
      <div className="flex flex-wrap gap-x-10 gap-y-4">
        <ChoiceControl
          label={t("language")}
          value={preferences.language}
          choices={[
            { value: "en", label: t("languageEn"), lang: "en" },
            { value: "de", label: t("languageDe"), lang: "de" },
          ]}
          onValueChange={handleLanguageChange}
        />
        <ChoiceControl
          label={t("theme")}
          value={preferences.theme}
          choices={[
            { value: "system", label: t("themeSystem") },
            { value: "light", label: t("themeLight") },
            { value: "dark", label: t("themeDark") },
          ]}
          onValueChange={handleThemeChange}
        />
      </div>
    </PageSection>
  );
}
