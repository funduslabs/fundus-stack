import { PageSection } from "@fundusstack/module-sdk/components";
import { type JSX, useId } from "react";
import { PageSaveBar } from "../../../components/PageSaveBar.tsx";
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
  const formId = useId();
  return (
    <PageSection title={t.fixed("settingsTitle")} description={t.fixed("modulesSettingsDescription")}>
      <form
        id={formId}
        ref={state.form}
        noValidate
        onSubmit={state.handleSubmit}
        className="flex max-w-2xl flex-col gap-4"
      >
        <FormFailure title={t.fixed("saveFailed")} failure={state.failure} />
        <CustomerModuleFields
          draft={state.draft}
          errors={state.errors}
          isNew={false}
          onChange={state.handleChange}
        />
      </form>
      <PageSaveBar
        isChanged={state.isChanged}
        isSaving={state.isPending}
        form={formId}
        save={state.save}
        onDiscard={state.reset}
      />
      <ModuleRiskDialog form={state} />
    </PageSection>
  );
}
