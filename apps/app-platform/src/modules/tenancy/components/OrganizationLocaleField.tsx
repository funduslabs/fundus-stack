import { isLanguage } from "@fundusstack/module-sdk";
import { Fieldset, RadioGroup, RadioGroupItem } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { IOrganizationLocaleFieldProps } from "../interfaces/IOrganizationLocaleFieldProps.ts";

/**
 * The language new members start with, one of the console's languages.
 *
 * @param props The language chosen and what takes another.
 * @returns The field.
 */
export function OrganizationLocaleField({
  value,
  canEdit,
  onChange,
}: IOrganizationLocaleFieldProps): JSX.Element {
  const t = useTenancyText();
  function handleValueChange(chosen: string): void {
    if (isLanguage(chosen)) onChange(chosen);
  }
  return (
    <Fieldset legend={t.fixed("defaultLocaleLabel")}>
      <RadioGroup
        value={value}
        disabled={!canEdit}
        aria-label={t("defaultLocaleLabel")}
        onValueChange={handleValueChange}
      >
        <RadioGroupItem value="en" label={t.fixed("languageEn")} />
        <RadioGroupItem value="de" label={t.fixed("languageDe")} />
      </RadioGroup>
    </Fieldset>
  );
}
