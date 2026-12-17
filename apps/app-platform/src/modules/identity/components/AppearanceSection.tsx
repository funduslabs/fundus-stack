import { isLanguage } from "@fundusstack/module-sdk";
import { PageSection } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../host/HostContext.tsx";
import { isThemeChoice } from "../../../services/isThemeChoice.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { ChoiceControl } from "./ChoiceControl.tsx";

/**
 * The language and theme of the console. A change applies at once to the
 * console and every module, without a reload, and is kept in this browser.
 *
 * @returns The section with both choices.
 */
export function AppearanceSection(): JSX.Element {
  const t = useIdentityText();
  const { preferences, setPreferences } = useHost();
  function handleLanguageChange(value: string): void {
    if (isLanguage(value)) setPreferences({ language: value });
  }
  function handleThemeChange(value: string): void {
    if (isThemeChoice(value)) setPreferences({ theme: value });
  }
  return (
    <PageSection title={t("appearanceTitle")} description={t("appearanceDescription")}>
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
