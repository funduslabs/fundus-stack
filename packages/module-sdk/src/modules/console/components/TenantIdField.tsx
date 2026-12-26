import type { JSX } from "react";
import { CopyButton } from "../../components/components/CopyButton.tsx";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import { TENANT_ID } from "../constants/TENANT_ID.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The read-only ID of the example console's tenant, with a button that copies it.
 *
 * @returns The field.
 */
export function TenantIdField(): JSX.Element {
  const t = useConsoleText();
  return (
    <Field label={t("console.settingsPage.tenantId")} description={t("console.settingsPage.useItInApiCalls")}>
      <Input
        readOnly
        defaultValue={TENANT_ID}
        inputClassName="font-mono text-sm"
        trailing={
          <CopyButton
            value={TENANT_ID}
            label={t("console.settingsPage.copyTenantId")}
            className="-mr-1.5 size-7"
          />
        }
      />
    </Field>
  );
}
