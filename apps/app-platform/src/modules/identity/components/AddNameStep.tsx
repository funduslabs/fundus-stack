import {
  Alert,
  DialogBody,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from "@fundusstack/module-sdk/components";
import { type ChangeEvent, type FormEvent, type JSX, useState } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useAddMfaFactor } from "../hooks/useAddMfaFactor.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IAddNameStepProps } from "../interfaces/IAddNameStepProps.ts";
import { SubmitFooter } from "./SubmitFooter.tsx";

/**
 * The first step of adding an authenticator app: its name. The platform
 * may ask for a new proof of identity first.
 *
 * @param props See {@link IAddNameStepProps}.
 * @returns The form with the name.
 */
export function AddNameStep({ onAdded }: IAddNameStepProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const add = useAddMfaFactor();
  const [name, setName] = useState("");
  const [isBlank, setIsBlank] = useState(false);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setIsBlank(name.trim() === "");
    if (name.trim() !== "") add.mutate(name.trim(), { onSuccess: (factor) => factor && onAdded(factor) });
  }
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    setName(event.target.value);
  }
  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogHeader>
        <DialogTitle>{t.fixed("addTitle")}</DialogTitle>
        <DialogDescription>{t.fixed("addNameDescription")}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <Field label={t.fixed("appName")} error={isBlank ? t.fixed("addNameRequired") : undefined} required>
          <Input
            name="name"
            maxLength={120}
            placeholder={t("addNamePlaceholder")}
            value={name}
            onChange={handleNameChange}
            data-autofocus
          />
        </Field>
        {add.isError && <Alert tone="danger">{errorText(i18n, add.error)}</Alert>}
      </DialogBody>
      <SubmitFooter submitLabel={t.fixed("addContinue")} isPending={add.isPending} />
    </form>
  );
}
