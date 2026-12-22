import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceInputsProps } from "../interfaces/ISourceInputsProps.ts";
import { MtlsField } from "./MtlsField.tsx";
import { SourceInput } from "./SourceInput.tsx";
import { SourceUrlField } from "./SourceUrlField.tsx";

/**
 * The fields of a secret source: name, slug (fixed once it exists), URL,
 * client certificate and where people configure it.
 *
 * @param props The state of the form and whether the source exists.
 * @returns The fields.
 */
export function SourceInputs({ form, isExisting }: ISourceInputsProps): JSX.Element {
  const t = useSecretsText();
  return (
    <>
      <SourceInput
        form={form}
        field="name"
        label={t("sourceName")}
        description={t("sourceNameHint")}
        required
      />
      <SourceInput
        form={form}
        field="slug"
        label={t("sourceSlug")}
        description={t(isExisting ? "sourceSlugFixed" : "sourceSlugHint")}
        required={!isExisting}
        disabled={isExisting}
      />
      <SourceUrlField form={form} />
      <MtlsField form={form} />
      <SourceInput
        form={form}
        field="configurationUrl"
        label={t("sourceConfigurationUrl")}
        description={t("sourceConfigurationUrlHint")}
      />
    </>
  );
}
