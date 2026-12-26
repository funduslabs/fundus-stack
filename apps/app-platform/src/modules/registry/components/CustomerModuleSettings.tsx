import { Button, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useModuleSettingsForm } from "../hooks/useModuleSettingsForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import { CustomerModuleFields } from "./CustomerModuleFields.tsx";
import { FormFailure } from "./FormFailure.tsx";
import { ModuleRiskDialog } from "./ModuleRiskDialog.tsx";

/**
 * Changes the name, description and URL of a customer module; a new URL
 * asks to confirm the module's risk first. Its slug never changes.
 *
 * @param props The module as read.
 * @returns The section with the form.
 */
export function CustomerModuleSettings(props: ICustomerModuleProps): JSX.Element {
  const t = useRegistryText();
  const state = useModuleSettingsForm(props);
  return (
    <PageSection title={t("settingsTitle")} description={t("modulesSettingsDescription")}>
      <form
        ref={state.form}
        noValidate
        onSubmit={state.handleSubmit}
        className="flex max-w-2xl flex-col gap-4"
      >
        <FormFailure title={t("saveFailed")} failure={state.failure} />
        <CustomerModuleFields
          draft={state.draft}
          errors={state.errors}
          isNew={false}
          onChange={state.handleChange}
        />
        <div>
          <Button type="submit" variant="primary" isLoading={state.isPending}>
            {t("save")}
          </Button>
        </div>
      </form>
      <ModuleRiskDialog form={state} />
    </PageSection>
  );
}
