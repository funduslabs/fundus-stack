import type { JSX } from "react";
import { Card, CardContent } from "../../components/components/Card.tsx";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import { Switch } from "../../components/components/Switch.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerSettingsTabProps } from "../interfaces/IServerSettingsTabProps.ts";
import { DefaultDecisionField } from "./DefaultDecisionField.tsx";

/**
 * The settings tab of a server's page in the example console.
 *
 * @param props See {@link IServerSettingsTabProps}.
 * @returns The form with the server's settings.
 */
export function ServerSettingsTab({ server }: IServerSettingsTabProps): JSX.Element {
  const t = useConsoleText();
  return (
    <Card>
      <CardContent className="flex max-w-xl flex-col gap-5 py-5">
        <Field label={t("console.serverDetailPage.displayName")}>
          <Input defaultValue={server.name} />
        </Field>
        <Field
          label={t("console.serverDetailPage.endpointUrl")}
          description={t("console.serverDetailPage.changingItReValidatesAll")}
        >
          <Input defaultValue={server.url} inputClassName="font-mono text-sm" />
        </Field>
        <DefaultDecisionField />
        <Field
          label={t("console.serverDetailPage.passUserIdentityToThe")}
          description={t("console.serverDetailPage.sendsAnOnBehalfOf")}
          orientation="horizontal"
          controlPlacement="end"
        >
          <Switch defaultChecked />
        </Field>
      </CardContent>
    </Card>
  );
}
