import {
  Form,
  Alert,
  DialogBody,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from "@fundusstack/module-sdk/components";
import type { ChangeEvent, FormEvent, JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IAddNameStepProps } from "../interfaces/IAddNameStepProps.ts";
import { SubmitFooter } from "./SubmitFooter.tsx";

/**
 * The first step of adding an authenticator app: its name. The platform
 * may ask for a new proof of identity next.
 *
 * @param props See {@link IAddNameStepProps}.
 * @returns The form with the name.
 */
export function AddNameStep({
  name,
  onNameChange,
  onSubmit,
  isPending,
  error,
}: IAddNameStepProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const isBlank = name.trim() === "";
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!isBlank && !isPending) onSubmit();
  }
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    onNameChange(event.target.value);
  }
  return (
    <Form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{t.fixed("addTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("addNameDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <Field label={t.fixed("appName")} problem={isBlank && t.fixed("addNameRequired")} required>
          <Input
            name="name"
            maxLength={120}
            placeholder={t("addNamePlaceholder")}
            value={name}
            onChange={handleNameChange}
            data-autofocus
          />
        </Field>
        {error !== null && <Alert tone="danger">{errorText(i18n, error)}</Alert>}
      </DialogBody>
      <SubmitFooter submitLabel={t.fixed("addContinue")} isPending={isPending} />
    </Form>
  );
}
