import { Alert, Button, DialogBody, DialogFooter } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceFormProps } from "../interfaces/ISourceFormProps.ts";
import { SourceInputs } from "./SourceInputs.tsx";

/**
 * The form of a secret source, new or existing.
 *
 * @param props The state of the form, whether the source exists and what closes the dialog.
 * @returns The form.
 */
export function SourceForm({ form, isExisting, onCancel }: ISourceFormProps): JSX.Element {
  const t = useSecretsText();
  return (
    <form noValidate className="contents" onSubmit={form.handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        {form.failure !== undefined && (
          <Alert tone="danger" role="alert">
            {form.failure}
          </Alert>
        )}
        <SourceInputs form={form} isExisting={isExisting} />
      </DialogBody>
      <DialogFooter>
        <Button type="button" disabled={form.isPending} onClick={onCancel}>
          {t.fixed("cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={form.isPending}>
          {t.fixed(isExisting ? "sourceSave" : "sourceCreateSubmit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
