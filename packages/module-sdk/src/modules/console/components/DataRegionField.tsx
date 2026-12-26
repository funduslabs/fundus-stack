import type { JSX } from "react";
import { Field } from "../../components/components/Field.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/components/Select.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The data region of the example console's tenant, fixed at its creation.
 *
 * @returns The disabled field.
 */
export function DataRegionField(): JSX.Element {
  const t = useConsoleText();
  return (
    <Field
      label={t("console.settingsPage.dataRegion")}
      description={t("console.settingsPage.fixedAtCreation")}
      disabled
    >
      <Select defaultValue="eu">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="eu">{t("console.settingsPage.euFrankfurt")}</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
