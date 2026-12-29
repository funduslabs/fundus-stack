import { Fieldset, RadioGroup, RadioGroupItem } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ICreateFolderFormPartProps } from "../interfaces/ICreateFolderFormPartProps.ts";

/**
 * Whether the platform keeps the secrets of a new folder, or a secret source.
 *
 * @param props The state of the form.
 * @returns The two options.
 */
export function FolderStoreField({ form }: ICreateFolderFormPartProps): JSX.Element {
  const t = useSecretsText();
  function handleValueChange(value: string): void {
    form.change({ isFromSource: value === "source" });
  }
  return (
    <Fieldset legend={t.fixed("createFolderStore")}>
      <RadioGroup
        aria-label={t("createFolderStore")}
        value={form.draft.isFromSource ? "source" : "internal"}
        onValueChange={handleValueChange}
      >
        <RadioGroupItem
          value="internal"
          label={t.fixed("createFolderInternal")}
          description={t.fixed("createFolderInternalHint")}
        />
        <RadioGroupItem
          value="source"
          label={t.fixed("createFolderFromSource")}
          description={t.fixed("createFolderSourceHint")}
        />
      </RadioGroup>
    </Fieldset>
  );
}
