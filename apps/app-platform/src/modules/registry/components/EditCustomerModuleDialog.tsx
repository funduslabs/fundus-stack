import type { JSX } from "react";
import { useModuleSettingsForm } from "../hooks/useModuleSettingsForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IEditCustomerModuleDialogProps } from "../interfaces/IEditCustomerModuleDialogProps.ts";
import { CustomerModuleFields } from "./CustomerModuleFields.tsx";
import { ModuleRiskDialog } from "./ModuleRiskDialog.tsx";
import { RegistryFormDialog } from "./RegistryFormDialog.tsx";

/**
 * Changes the name, description and URL of a customer module; a new URL
 * asks to confirm the module's risk first.
 * Its slug never changes. Render it only while it is open, so the form
 * starts with the current values each time.
 *
 * @param props The module as read, what closes the dialog and where focus goes back to.
 * @returns The dialog.
 */
export function EditCustomerModuleDialog({
  module,
  onClose,
  returnFocusTo,
}: IEditCustomerModuleDialogProps): JSX.Element {
  const t = useRegistryText();
  const state = useModuleSettingsForm({ module }, onClose);
  const { draft, problems, errors } = state;
  return (
    <RegistryFormDialog
      isOpen
      onClose={onClose}
      {...(returnFocusTo === undefined ? {} : { returnFocusTo })}
      title={t.fixed("modulesEditTitle")}
      description={t.fixed("modulesSettingsDescription")}
      submit={t.fixed("save")}
      failureTitle={t.fixed("saveFailed")}
      form={state}
      question={<ModuleRiskDialog form={state} />}
    >
      <CustomerModuleFields {...{ draft, problems, errors }} isNew={false} onChange={state.handleChange} />
    </RegistryFormDialog>
  );
}
