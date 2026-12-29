import { Button, Field, Textarea } from "@fundusstack/module-sdk/components";
import { FileUp } from "lucide-react";
import { type ChangeEvent, type JSX, useRef } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IEnvContentFieldProps } from "../interfaces/IEnvContentFieldProps.ts";

/**
 * The content of a `.env` file, pasted or read from a file in the browser.
 *
 * @param props The content, what takes a new one, and whether it is missing.
 * @returns The field.
 */
export function EnvContentField({ value, onChange, isMissing }: IEnvContentFieldProps): JSX.Element {
  const t = useSecretsText();
  const fileInput = useRef<HTMLInputElement>(null);
  function handleChange(event: ChangeEvent<HTMLTextAreaElement>): void {
    onChange(event.target.value);
  }
  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const [file] = event.target.files ?? [];
    void file?.text().then(onChange);
  }
  function handleChoose(): void {
    fileInput.current?.click();
  }
  return (
    <div className="flex flex-col items-start gap-3">
      <Field
        className="w-full"
        label={t.fixed("importContent")}
        description={t.fixed("importContentHint")}
        error={isMissing ? t.fixed("importContentMissing") : undefined}
        required
      >
        <Textarea
          className="font-mono"
          rows={8}
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={handleChange}
        />
      </Field>
      <input ref={fileInput} type="file" hidden aria-label={t("importFile")} onChange={handleFileChange} />
      <Button type="button" size="sm" onClick={handleChoose}>
        <FileUp aria-hidden /> {t.fixed("importFile")}
      </Button>
    </div>
  );
}
