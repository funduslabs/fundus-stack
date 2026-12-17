import { Field, Switch } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ISubteamsSwitchProps } from "../interfaces/ISubteamsSwitchProps.ts";

/**
 * Whether a team's assignment also reaches the members of every subteam.
 *
 * @param props The state and its change.
 * @returns The field.
 */
export function SubteamsSwitch({ checked, onCheckedChange }: ISubteamsSwitchProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Field
      orientation="horizontal"
      label={i18n.t("orgAccess.grants.includeSubteams")}
      description={i18n.t("orgAccess.grants.includeSubteamsDescription")}
    >
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </Field>
  );
}
