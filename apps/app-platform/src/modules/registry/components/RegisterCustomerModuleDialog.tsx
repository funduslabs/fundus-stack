import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useRegisterModuleForm } from "../hooks/useRegisterModuleForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IRegisterCustomerServiceDialogProps } from "../interfaces/IRegisterCustomerServiceDialogProps.ts";
import { customerModulePathOf } from "../services/customerModulePathOf.ts";
import { CustomerModuleFields } from "./CustomerModuleFields.tsx";
import { FormFailure } from "./FormFailure.tsx";
import { ModuleRiskDialog } from "./ModuleRiskDialog.tsx";
import { RegisterFooter } from "./RegisterFooter.tsx";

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
  const handleOpenChange = (open: boolean): void => {
    if (open || state.isPending) return;
    state.reset();
    props.onOpenChange(false);
  };
  return (
    <Dialog open={props.open} onOpenChange={handleOpenChange}>
      <DialogContent
        closeLabel={t("cancel")}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          props.returnFocusTo.current?.focus();
        }}
      >
        <form ref={state.form} noValidate onSubmit={state.handleSubmit} className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>{t.fixed("modulesFormTitle")}</DialogTitle>
            <DialogDescription>{t.fixed("modulesFormDescription")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <FormFailure title={t.fixed("modulesFailed")} failure={state.failure} />
            <CustomerModuleFields
              draft={state.draft}
              errors={state.errors}
              isNew
              onChange={state.handleChange}
            />
          </DialogBody>
          <RegisterFooter isPending={state.isPending} onCancel={() => handleOpenChange(false)} />
        </form>
        <ModuleRiskDialog form={state} />
      </DialogContent>
    </Dialog>
  );
}
