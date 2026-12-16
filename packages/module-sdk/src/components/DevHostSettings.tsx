import { type JSX, useState } from "react";
import { useDevHostText } from "../hooks/useDevHostText.ts";
import { useLanguage } from "../hooks/useLanguage.ts";
import { useTheme } from "../hooks/useTheme.ts";
import type { IDevHostSettings } from "../interfaces/IDevHostSettings.ts";
import type { ITestPlatform } from "../interfaces/ITestPlatform.ts";
import { isLanguage, SUPPORTED_LANGUAGES } from "../languages.ts";
import { writeDevHostSettings } from "../services/writeDevHostSettings.ts";

/**
 * The permissions, the language and the theme of the test user of the
 * development host, kept across reloads.
 * @param props The test platform and the slug of the module.
 * @returns The form.
 */
export function DevHostSettings({
  test,
  slug,
}: {
  readonly test: ITestPlatform;
  readonly slug: string;
}): JSX.Element {
  const language = useLanguage();
  const theme = useTheme();
  const t = useDevHostText();
  const [draft, setDraft] = useState(test.permissions.join(" "));
  const save = (changes: Partial<IDevHostSettings>) =>
    writeDevHostSettings(slug, { permissions: test.permissions, language, theme, ...changes });
  return (
    <form
      style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "end" }}
      onSubmit={(event) => {
        event.preventDefault();
        const permissions = draft.split(/[\s,]+/u).filter(Boolean);
        save({ permissions });
        test.setPermissions(permissions);
      }}
    >
      <label style={{ display: "grid", gap: "0.25rem", flex: "1 1 20rem" }}>
        {t("permissions")}
        <input
          value={draft}
          placeholder={t("permissionsPlaceholder")}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      <button type="submit">{t("applyPermissions")}</button>
      <label style={{ display: "grid", gap: "0.25rem" }}>
        {t("language")}
        <select
          value={language}
          onChange={(event) => {
            const next = event.target.value;
            if (!isLanguage(next)) return;
            save({ language: next });
            test.setLanguage(next);
          }}
        >
          {SUPPORTED_LANGUAGES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label style={{ display: "grid", gap: "0.25rem" }}>
        {t("theme")}
        <select
          value={theme}
          onChange={(event) => {
            const next = event.target.value === "dark" ? "dark" : "light";
            save({ theme: next });
            test.setTheme(next);
          }}
        >
          <option value="light">{t("themeLight")}</option>
          <option value="dark">{t("themeDark")}</option>
        </select>
      </label>
    </form>
  );
}
