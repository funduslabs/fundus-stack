import { NeverRecord } from "@fundusstack/module-sdk";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useRegisterForm } from "../hooks/useRegisterForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IRegisterCustomerServiceDialogProps } from "../interfaces/IRegisterCustomerServiceDialogProps.ts";
import { customerServicePathOf } from "../services/customerServicePathOf.ts";
import { CustomerServiceFields } from "./CustomerServiceFields.tsx";
import { RegistryFormDialog } from "./RegistryFormDialog.tsx";

/**
 * Registers a customer service: slug, name, URL and the certificate
 * authority of its server; opens the registered service.
 *
 * @param props Whether it is open, and where focus goes back to.
 * @returns The dialog.
 */
export function RegisterCustomerServiceDialog(props: IRegisterCustomerServiceDialogProps): JSX.Element {
  const t = useRegistryText();
  const navigate = useNavigate();
  const state = useRegisterForm(props.open, (id) => void navigate({ to: customerServicePathOf(id) }));
  const { draft, problems, errors } = state;
  function handleClose(): void {
    state.reset();
    props.onOpenChange(false);
  }
  return (
    <NeverRecord>
      <RegistryFormDialog
        isOpen={props.open}
        onClose={handleClose}
        returnFocusTo={props.returnFocusTo}
        title={t.fixed("formTitle")}
        description={t.fixed("formDescription")}
        submit={t.fixed("submit")}
        failureTitle={t.fixed("failed")}
        form={state}
      >
        <CustomerServiceFields {...{ draft, problems, errors }} isNew onChange={state.handleChange} />
      </RegistryFormDialog>
    </NeverRecord>
  );
}
