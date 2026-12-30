import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Form,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRowReturnFocus } from "../../../hooks/useRowReturnFocus.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IRegistryFormDialogProps } from "../interfaces/IRegistryFormDialogProps.ts";
import { FormFailure } from "./FormFailure.tsx";
import { FormFooter } from "./FormFooter.tsx";

/**
 * The dialog around a form that registers or changes a module or service.
 * It stays open until the platform answered, and gives focus back when it closes.
 *
 * @param props The form, its texts and fields, and what closes the dialog.
 * @returns The dialog.
 */
export function RegistryFormDialog({ form, onClose, ...props }: IRegistryFormDialogProps): JSX.Element {
  const t = useRegistryText();
  const focus = useRowReturnFocus();
  function handleOpenChange(isOpen: boolean): void {
    if (!isOpen && !form.isPending) onClose();
  }
  function handleCloseAutoFocus(event: Event): void {
    if (props.returnFocusTo === undefined) {
      focus.onCloseAutoFocus(event);
      return;
    }
    event.preventDefault();
    props.returnFocusTo.current?.focus();
  }
  return (
    <Dialog open={props.isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        closeLabel={t("cancel")}
        onOpenAutoFocus={focus.onOpenAutoFocus}
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        <Form ref={form.form} onSubmit={form.handleSubmit} className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>{props.title}</DialogTitle>
            <DialogDescription>{props.description}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <FormFailure title={props.failureTitle} failure={form.failure} />
            {props.children}
          </DialogBody>
          <FormFooter submit={props.submit} isPending={form.isPending} onCancel={onClose} />
        </Form>
        {props.question}
      </DialogContent>
    </Dialog>
  );
}
