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
 * The setting of a server in the example console that decides what happens with its new tools.
 *
 * @returns The field with its select.
 */
export function DefaultDecisionField(): JSX.Element {
  const t = useConsoleText();
  return (
    <Field label={t("console.serverDetailPage.defaultDecisionForNewTools")}>
      <Select defaultValue="ask">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="allow">{t("console.serverDetailPage.allow")}</SelectItem>
          <SelectItem value="ask">{t("console.serverDetailPage.askForApproval")}</SelectItem>
          <SelectItem value="block">{t("console.serverDetailPage.block")}</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
