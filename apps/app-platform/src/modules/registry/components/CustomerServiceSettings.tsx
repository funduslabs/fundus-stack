import { PageSection } from "@fundusstack/module-sdk/components";
import { type JSX, useId } from "react";
import { PageSaveBar } from "../../../components/PageSaveBar.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { useSettingsForm } from "../hooks/useSettingsForm.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import { CustomerServiceFields } from "./CustomerServiceFields.tsx";
import { FormFailure } from "./FormFailure.tsx";

/**
 * Changes the name, URL and certificate authority of a customer service;
 * its slug never changes.
 *
 * @param props The service as read.
 * @returns The section with the form.
 */
export function CustomerServiceSettings(props: ICustomerServiceProps): JSX.Element {
  const t = useRegistryText();
  const state = useSettingsForm(props);
  const formId = useId();
  return (
    <PageSection title={t.fixed("settingsTitle")} description={t.fixed("settingsDescription")}>
      <form
        id={formId}
        ref={state.form}
        noValidate
        onSubmit={state.handleSubmit}
        className="flex max-w-2xl flex-col gap-4"
      >
        <FormFailure title={t.fixed("saveFailed")} failure={state.failure} />
        <CustomerServiceFields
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
    </PageSection>
  );
}
