import { NeverRecord } from "@fundusstack/module-sdk";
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
import { useRegisterForm } from "../hooks/useRegisterForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IRegisterCustomerServiceDialogProps } from "../interfaces/IRegisterCustomerServiceDialogProps.ts";
import { customerServicePathOf } from "../services/customerServicePathOf.ts";
import { CustomerServiceFields } from "./CustomerServiceFields.tsx";
import { FormFailure } from "./FormFailure.tsx";
import { RegisterFooter } from "./RegisterFooter.tsx";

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
  const handleOpenChange = (open: boolean): void => {
    if (open || state.isPending) return;
    state.reset();
    props.onOpenChange(false);
  };
  return (
    <NeverRecord>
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
              <DialogTitle>{t.fixed("formTitle")}</DialogTitle>
              <DialogDescription>{t.fixed("formDescription")}</DialogDescription>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-4">
              <FormFailure title={t.fixed("failed")} failure={state.failure} />
              <CustomerServiceFields
                draft={state.draft}
                errors={state.errors}
                isNew
                onChange={state.handleChange}
              />
            </DialogBody>
            <RegisterFooter isPending={state.isPending} onCancel={() => handleOpenChange(false)} />
          </form>
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
