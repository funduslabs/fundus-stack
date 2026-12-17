import type { Language } from "@fundusstack/module-sdk";
import { Field, Input, PageSection } from "@fundusstack/ui";
import type { ChangeEvent, JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IOrganizationGeneralSectionProps } from "../interfaces/IOrganizationGeneralSectionProps.ts";
import { OrganizationLocaleField } from "./OrganizationLocaleField.tsx";

/**
 * The organisation's name, its address, which only the operator changes,
 * and the language new members start with.
 *
 * @param props The draft, the address and what takes a change.
 * @returns The section.
 */
export function OrganizationGeneralSection(props: IOrganizationGeneralSectionProps): JSX.Element {
  const { draft, host, isNameMissing, canEdit, onChange } = props;
  const { i18n } = useHost();
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange({ ...draft, name: event.target.value });
  }
  function handleLocaleChange(language: Language): void {
    onChange({ ...draft, defaultLocale: language });
  }
  return (
    <PageSection
      layout="split"
      title={i18n.t("organization.general")}
      description={i18n.t("organization.generalDescription")}
    >
      <div className="flex flex-col gap-5">
        <Field
          label={i18n.t("organization.name")}
          required
          disabled={!canEdit}
          error={isNameMissing ? i18n.t("organization.nameRequired") : undefined}
        >
          <Input value={draft.name} maxLength={120} onChange={handleNameChange} />
        </Field>
        <Field label={i18n.t("organization.address")} description={i18n.t("organization.addressDescription")}>
          <Input value={host} readOnly />
        </Field>
        <OrganizationLocaleField
          value={draft.defaultLocale}
          canEdit={canEdit}
          onChange={handleLocaleChange}
        />
      </div>
    </PageSection>
  );
}
