import { Alert, Button, DialogBody, DialogFooter, Field, Switch } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IImportEnvFormProps } from "../interfaces/IImportEnvFormProps.ts";
import { EnvContentField } from "./EnvContentField.tsx";

/**
 * The content of a `.env` file and whether it replaces existing values.
 *
 * @param props The import and what closes the dialog.
 * @returns The form.
 */
export function ImportEnvForm({ envImport, onCancel }: IImportEnvFormProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const { isPending, error, start } = envImport;
  const [content, setContent] = useState("");
  const [shouldReplace, setShouldReplace] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const isMissing = content.trim() === "";
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setHasSubmitted(true);
    if (!isMissing && !isPending) start({ content, shouldReplace });
  }
  return (
    <form noValidate className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        {error !== null && (
          <Alert tone="danger" role="alert" title={t("importFailed")}>
            {describe(error)}
          </Alert>
        )}
        <EnvContentField value={content} onChange={setContent} isMissing={hasSubmitted && isMissing} />
        <Field orientation="horizontal" label={t("importReplace")} description={t("importReplaceHint")}>
          <Switch checked={shouldReplace} onCheckedChange={setShouldReplace} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button type="button" disabled={isPending} onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={isPending}>
          {t("importSubmit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
