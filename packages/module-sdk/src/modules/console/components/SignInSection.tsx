import type { JSX } from "react";
import { Field } from "../../components/components/Field.tsx";
import { PageSection } from "../../components/components/Page.tsx";
import { Slider } from "../../components/components/Slider.tsx";
import { Switch } from "../../components/components/Switch.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { LoginMethodFieldset } from "./LoginMethodFieldset.tsx";

/**
 * The sign-in section of the example console's settings.
 *
 * @returns The section with the login method, MFA and session lifetime.
 */
export function SignInSection(): JSX.Element {
  const t = useConsoleText();
  return (
    <PageSection
      layout="split"
      title={t("console.settingsPage.signIn")}
      description={t("console.settingsPage.appliesToEveryMemberAnd")}
    >
      <div className="flex flex-col gap-6">
        <LoginMethodFieldset />
        <Field
          label={t("console.settingsPage.requirePhishingResistantMfa")}
          description={t("console.settingsPage.passkeysOrFido2KeysFor")}
          orientation="horizontal"
          controlPlacement="end"
        >
          <Switch defaultChecked />
        </Field>
        <Field
          label={t("console.settingsPage.sessionLifetime")}
          description={t("console.settingsPage.n8HoursThenMembersSign")}
        >
          <Slider defaultValue={[8]} min={1} max={24} />
        </Field>
      </div>
    </PageSection>
  );
}
