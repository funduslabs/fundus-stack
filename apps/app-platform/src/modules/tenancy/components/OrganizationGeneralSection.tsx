import type { Language } from "@fundusstack/module-sdk";
import { Field, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { IOrganizationGeneralSectionProps } from "../interfaces/IOrganizationGeneralSectionProps.ts";
import { OrganizationAddressField } from "./OrganizationAddressField.tsx";
import { OrganizationLocaleField } from "./OrganizationLocaleField.tsx";
import { OrganizationSettingsSection } from "./OrganizationSettingsSection.tsx";

/**
 * The organisation's name, its address, which only the operator changes,
 * and the language new members start with.
 *
 * @param props The draft, the address and what takes a change.
 * @returns The section.
 */
export function OrganizationGeneralSection(props: IOrganizationGeneralSectionProps): JSX.Element {
  const { draft, host, baseDomain, isNameMissing, canEdit, onChange } = props;
  const t = useTenancyText();
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange({ ...draft, name: event.target.value });
  }
  function handleLocaleChange(language: Language): void {
    onChange({ ...draft, defaultLocale: language });
  }
  return (
    <OrganizationSettingsSection slug="general" description={t.fixed("generalDescription")}>
      <div className="flex flex-col gap-5">
        <Field
          label={t.fixed("nameLabel")}
          required
          disabled={!canEdit}
          error={isNameMissing ? t.fixed("nameRequired") : undefined}
        >
          <Input value={draft.name} maxLength={120} onChange={handleNameChange} />
        </Field>
        <OrganizationAddressField host={host} baseDomain={baseDomain} />
        <OrganizationLocaleField
          value={draft.defaultLocale}
          canEdit={canEdit}
          onChange={handleLocaleChange}
        />
      </div>
    </OrganizationSettingsSection>
  );
}
