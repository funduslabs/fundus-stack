import { NeverRecord } from "@fundusstack/module-sdk";
import type { JSX } from "react";
import { useSettingsForm } from "../hooks/useSettingsForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IEditCustomerServiceDialogProps } from "../interfaces/IEditCustomerServiceDialogProps.ts";
import { CustomerServiceFields } from "./CustomerServiceFields.tsx";
import { RegistryFormDialog } from "./RegistryFormDialog.tsx";

/**
 * Changes the name, URL and certificate authority of a customer service.
 * Its slug never changes. Render it only while it is open, so the form
 * starts with the current values each time.
 *
 * @param props The service as read, what closes the dialog and where focus goes back to.
 * @returns The dialog.
 */
export function EditCustomerServiceDialog({
  service,
  onClose,
  returnFocusTo,
}: IEditCustomerServiceDialogProps): JSX.Element {
  const t = useRegistryText();
  const state = useSettingsForm({ service }, onClose);
  const { draft, problems, errors } = state;
  return (
    <NeverRecord>
      <RegistryFormDialog
        isOpen
        onClose={onClose}
        {...(returnFocusTo === undefined ? {} : { returnFocusTo })}
        title={t.fixed("editTitle")}
        description={t.fixed("settingsDescription")}
        submit={t.fixed("save")}
        failureTitle={t.fixed("saveFailed")}
        form={state}
      >
        <CustomerServiceFields {...{ draft, problems, errors }} isNew={false} onChange={state.handleChange} />
      </RegistryFormDialog>
    </NeverRecord>
  );
}
