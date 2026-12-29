import {
  Alert,
  Button,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProviderForm } from "../hooks/useIdentityProviderForm.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderFormProps } from "../interfaces/IIdentityProviderFormProps.ts";
import { IdentityProviderFields } from "./IdentityProviderFields.tsx";

/**
 * The form of an identity provider in its dialog: heading, fields, why
 * saving failed, cancel and save.
 *
 * @param props The provider to change, if any, what gets the saved one, what dismisses the form.
 * @returns The form.
 */
export function IdentityProviderForm({
  provider,
  onSaved,
  onCancel,
}: IIdentityProviderFormProps): JSX.Element {
  const t = useIdentityProvidersText();
  const form = useIdentityProviderForm(provider, onSaved);
  const isNew = provider === undefined;
  return (
    <form ref={form.formRef} noValidate onSubmit={form.handleSubmit} className="flex min-h-0 flex-col">
      <DialogHeader>
        <DialogTitle>{t.fixed(isNew ? "formCreateTitle" : "formEditTitle")}</DialogTitle>
        <DialogDescription>
          {t.fixed(isNew ? "formCreateDescription" : "formEditDescription")}
        </DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        {form.failure !== undefined && (
          <Alert tone="danger" role="alert" title={t.fixed("formFailed")}>
            {form.failure}
          </Alert>
        )}
        <IdentityProviderFields
          draft={form.draft}
          errors={form.errors}
          isNew={isNew}
          onChange={form.handleChange}
        />
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="secondary" disabled={form.isPending} onClick={onCancel}>
          {t.fixed("formCancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={form.isPending}>
          {t.fixed(isNew ? "formCreate" : "formSave")}
        </Button>
      </DialogFooter>
    </form>
  );
}
