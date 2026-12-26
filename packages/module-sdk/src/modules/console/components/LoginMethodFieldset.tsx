import type { JSX } from "react";
import { Fieldset } from "../../components/components/Field.tsx";
import { RadioGroup, RadioGroupItem } from "../../components/components/RadioGroup.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The choice of how the members of the example console's tenant sign in.
 *
 * @returns The fieldset with one radio item per login method.
 */
export function LoginMethodFieldset(): JSX.Element {
  const t = useConsoleText();
  return (
    <Fieldset legend={t("console.settingsPage.loginMethod")}>
      <RadioGroup defaultValue="sso" aria-label={t("console.settingsPage.loginMethod")}>
        <RadioGroupItem
          value="sso"
          label={t("console.settingsPage.ssoOnly")}
          description={t("console.settingsPage.membersSignInWithMicrosoft")}
        />
        <RadioGroupItem
          value="sso-password"
          label={t("console.settingsPage.ssoAndPassword")}
          description={t("console.settingsPage.allowsBreakGlassAccountsWith")}
        />
      </RadioGroup>
    </Fieldset>
  );
}
