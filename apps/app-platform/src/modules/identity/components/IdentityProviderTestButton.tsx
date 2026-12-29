import { Button } from "@fundusstack/module-sdk/components";
import { PlugZap } from "lucide-react";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderTestButtonProps } from "../interfaces/IIdentityProviderTestButtonProps.ts";

/**
 * Tests a provider: the platform fetches its discovery document and keys.
 *
 * @param props Whether it is being tested, and what tests it.
 * @returns The button.
 */
export function IdentityProviderTestButton({
  isTesting,
  onTest,
}: IIdentityProviderTestButtonProps): JSX.Element {
  const t = useIdentityProvidersText();
  return (
    <Button isLoading={isTesting} disabled={isTesting} onClick={onTest}>
      <PlugZap aria-hidden />
      {t.fixed("detailTest")}
    </Button>
  );
}
