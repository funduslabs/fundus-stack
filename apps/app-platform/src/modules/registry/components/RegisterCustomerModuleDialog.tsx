import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useRegisterModuleForm } from "../hooks/useRegisterModuleForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IRegisterCustomerServiceDialogProps } from "../interfaces/IRegisterCustomerServiceDialogProps.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";
import { CustomerModuleFields } from "./CustomerModuleFields.tsx";
import { ModuleRiskDialog } from "./ModuleRiskDialog.tsx";
import { RegistryFormDialog } from "./RegistryFormDialog.tsx";

/**
 * Registers a customer module: slug, name, description and the URL of its
 * server, after confirming its risk; opens the registered module.
 *
 * @param props Whether it is open, and where focus goes back to.
 * @returns The dialog.
 */
export function RegisterCustomerModuleDialog(props: IRegisterCustomerServiceDialogProps): JSX.Element {
  const t = useRegistryText();
  const navigate = useNavigate();
  const state = useRegisterModuleForm(props.open, (id) => void navigate({ to: customerModulePathOf(id) }));
  const { draft, problems, errors } = state;
  function handleClose(): void {
    state.reset();
    props.onOpenChange(false);
  }
  return (
    <RegistryFormDialog
      isOpen={props.open}
      onClose={handleClose}
      returnFocusTo={props.returnFocusTo}
      title={t.fixed("modulesFormTitle")}
      description={t.fixed("modulesFormDescription")}
      submit={t.fixed("submit")}
      failureTitle={t.fixed("modulesFailed")}
      form={state}
      question={<ModuleRiskDialog form={state} />}
    >
      <CustomerModuleFields {...{ draft, problems, errors }} isNew onChange={state.handleChange} />
    </RegistryFormDialog>
  );
}
