import type { IIdentityProviderTest } from "@fundusstack/platform-sdk";
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardHeader,
  DescriptionList,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderTestResultProps } from "../interfaces/IIdentityProviderTestResultProps.ts";
import type { IIdentityProvidersTextKey } from "../interfaces/IIdentityProvidersTextKey.ts";

/** One check of a test. */
type ICheck = IIdentityProviderTest["checks"][number];

/** The text of each check. */
const CHECK_TEXTS = {
  discovery: "checkDiscovery",
  issuer: "checkIssuer",
  endpoints: "checkEndpoints",
  signing_keys: "checkSigningKeys",
} as const satisfies Record<ICheck["name"], IIdentityProvidersTextKey>;

/** The text of each reason a check failed. */
const REASON_TEXTS = {
  unreachable: "reasonUnreachable",
  invalid_document: "reasonInvalidDocument",
  issuer_mismatch: "reasonIssuerMismatch",
  missing_endpoints: "reasonMissingEndpoints",
  unusable_endpoints: "reasonUnusableEndpoints",
  invalid_key_set: "reasonInvalidKeySet",
  no_signing_keys: "reasonNoSigningKeys",
  not_checked: "reasonNotChecked",
} as const satisfies Record<NonNullable<ICheck["reason"]>, IIdentityProvidersTextKey>;

/**
 * The result of the last test of a provider on this page: whether it is
 * running, whether every check passed, and each check with whether it
 * passed and why not. Nothing before the first test; a test that could
 * not run is reported in a toast instead.
 *
 * @param props The test.
 * @returns The card, or nothing.
 */
export function IdentityProviderTestResult({ test }: IIdentityProviderTestResultProps): JSX.Element | null {
  const t = useIdentityProvidersText();
  if (!test.isPending && test.data === undefined) return null;
  const result = test.isPending ? undefined : test.data;
  return (
    <Card aria-busy={test.isPending}>
      <CardHeader titleAs="h2" title={t.fixed("testTitle")} description={t.fixed("testDescription")} />
      <CardContent className="flex flex-col gap-4">
        {result === undefined ? (
          <Alert tone="info" title={t.fixed("testRunning")} />
        ) : (
          <>
            <Alert
              tone={result.isPassed ? "success" : "danger"}
              title={t.fixed(result.isPassed ? "testPassed" : "testFailed")}
            />
            <DescriptionList
              aria-label={t("testChecks")}
              items={result.checks.map((check) => ({
                key: check.name,
                term: t(CHECK_TEXTS[check.name]),
                details: <CheckOutcome check={check} />,
              }))}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** Whether a check passed, failed or was not checked, and why. */
function CheckOutcome({ check }: { readonly check: ICheck }): JSX.Element {
  const t = useIdentityProvidersText();
  if (check.isPassed) return <Badge tone="success">{t.fixed("checkPassed")}</Badge>;
  const isSkipped = check.reason === "not_checked";
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge tone={isSkipped ? "neutral" : "danger"}>
        {t.fixed(isSkipped ? "checkNotChecked" : "checkFailed")}
      </Badge>
      {check.reason !== null && <span>{t.fixed(REASON_TEXTS[check.reason])}</span>}
    </div>
  );
}
