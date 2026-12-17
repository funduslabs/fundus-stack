import { isLanguage } from "@fundusstack/module-sdk";
import { Fieldset, RadioGroup, RadioGroupItem } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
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
  const { i18n } = useHost();
  function handleValueChange(chosen: string): void {
    if (isLanguage(chosen)) onChange(chosen);
  }
  return (
    <Fieldset legend={i18n.t("organization.defaultLocale")}>
      <RadioGroup
        value={value}
        disabled={!canEdit}
        aria-label={i18n.t("organization.defaultLocale")}
        onValueChange={handleValueChange}
      >
        <RadioGroupItem value="en" label={i18n.t("languages.en")} />
        <RadioGroupItem value="de" label={i18n.t("languages.de")} />
      </RadioGroup>
    </Fieldset>
  );
}
