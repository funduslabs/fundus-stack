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
  const save: ISave = (changes) =>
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
      <LanguageField test={test} save={save} />
      <ThemeField test={test} save={save} />
    </form>
  );
}

/** Saves changed settings of the development host. */
type ISave = (changes: Partial<IDevHostSettings>) => void;

/** The props of a field of the settings. */
interface IFieldProps {
  /** The test platform whose language, theme or permissions the field changes. */
  readonly test: ITestPlatform;
  /** Stores a changed setting so it survives a reload of the development host. */
  readonly save: ISave;
}

/** The language of the test user. */
function LanguageField({ test, save }: IFieldProps): JSX.Element {
  const language = useLanguage();
  const t = useDevHostText();
  return (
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
  );
}

/** The theme of the test user. */
function ThemeField({ test, save }: IFieldProps): JSX.Element {
  const theme = useTheme();
  const t = useDevHostText();
  return (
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
  );
}
