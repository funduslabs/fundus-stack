import { Form, Alert, DialogBody, Field, Switch } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { OrganizationPrincipalPicker } from "../../../components/OrganizationPrincipalPicker.tsx";
import { useGiveAccessForm } from "../hooks/useGiveAccessForm.ts";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IGiveAccessDialogProps } from "../interfaces/IGiveAccessDialogProps.ts";
import { GiveAccessFooter } from "./GiveAccessFooter.tsx";
import { RightField } from "./RightField.tsx";

/**
 * Which right to give, and to whom.
 *
 * @param props The folder, its rights and what closes the dialog.
 * @returns The form.
 */
export function GiveAccessForm(props: IGiveAccessDialogProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const form = useGiveAccessForm(props);
  function handleCancel(): void {
    props.onOpenChange(false);
  }
  return (
    <Form className="contents" onSubmit={form.handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        <RightField value={form.right} onChange={form.setRight} />
        <OrganizationPrincipalPicker
          types={form.types}
          selected={form.selected}
          onSelectedChange={form.setSelected}
          excluded={form.excluded}
        />
        {form.hasTeams && (
          <Field
            orientation="horizontal"
            label={t.fixed("accessIncludeSubteams")}
            description={t.fixed("accessIncludeSubteamsDescription")}
          >
            <Switch checked={form.isIncludingSubteams} onCheckedChange={form.setIsIncludingSubteams} />
          </Field>
        )}
        {form.error !== null && (
          <Alert tone="danger" role="alert" title={t.fixed("accessGiveFailed")}>
            {describe(form.error)}
          </Alert>
        )}
      </DialogBody>
      <GiveAccessFooter form={form} onCancel={handleCancel} />
    </Form>
  );
}
