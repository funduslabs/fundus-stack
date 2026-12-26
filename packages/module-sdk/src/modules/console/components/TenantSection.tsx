import type { JSX } from "react";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import { Textarea } from "../../components/components/Textarea.tsx";
import { PageSection } from "../../components/components/Page.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { DataRegionField } from "./DataRegionField.tsx";
import { TenantIdField } from "./TenantIdField.tsx";

/**
 * The tenant section of the example console's settings.
 *
 * @returns The section with the tenant's name, ID, data region and notice.
 */
export function TenantSection(): JSX.Element {
  const t = useConsoleText();
  return (
    <PageSection
      layout="split"
      title={t("console.settingsPage.tenant")}
      description={t("console.settingsPage.visibleToAllMembersOf")}
    >
      <div className="flex flex-col gap-5">
        <Field label={t("console.settingsPage.name")}>
          <Input defaultValue={t("console.settingsPage.acmeCorp")} />
        </Field>
        <TenantIdField />
        <DataRegionField />
        <Field
          label={t("console.settingsPage.noticeForMembers")}
          description={t("console.settingsPage.shownOnTheLoginScreen")}
        >
          <Textarea defaultValue={t("console.settingsPage.notice")} />
        </Field>
      </div>
    </PageSection>
  );
}
