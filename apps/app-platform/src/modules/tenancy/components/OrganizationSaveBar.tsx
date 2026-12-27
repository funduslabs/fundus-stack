import type { JSX } from "react";
import { PageSaveBar } from "../../../components/PageSaveBar.tsx";
import type { IOrganizationSaveBarProps } from "../interfaces/IOrganizationSaveBarProps.ts";

/**
 * Saves or discards the changed settings of the organisation; an empty
 * name has to be corrected or discarded.
 *
 * @param props The state of the form and its `id`.
 * @returns The bar.
 */
export function OrganizationSaveBar({ form, formId }: IOrganizationSaveBarProps): JSX.Element {
  return (
    <PageSaveBar
      isChanged={form.isChanged}
      isSaving={form.isSaving}
      isSaveDisabled={form.isNameMissing}
      form={formId}
      save={form.save}
      onDiscard={form.discard}
    />
  );
}
