import { Field, Switch } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { ISubteamsSwitchProps } from "../interfaces/ISubteamsSwitchProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Whether a team's assignment also reaches the members of every subteam, below a line, with the switch on the right.
 *
 * @param props The state and its change.
 * @returns The field.
 */
export function SubteamsSwitch({ checked, onCheckedChange }: ISubteamsSwitchProps): JSX.Element {
  const t = useAccessText();
  return (
    <Field
      orientation="horizontal"
      controlPlacement="end"
      className="rule-t items-center gap-6 pt-6"
      label={t.fixed("grantsIncludeSubteams")}
      description={t.fixed("grantsIncludeSubteamsDescription")}
    >
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </Field>
  );
}
