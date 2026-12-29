import { Alert, Button, Card, CardContent, CardHeader, Text } from "@fundusstack/module-sdk/components";
import { Eye, EyeOff } from "lucide-react";
import type { JSX } from "react";
import { useRevealedValue } from "../hooks/useRevealedValue.ts";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretDetailProps } from "../interfaces/ISecretDetailProps.ts";
import { SecretValueText } from "./SecretValueText.tsx";

/**
 * The value of a secret, masked until somebody with the right asks for it,
 * and masked again after 30 seconds.
 *
 * @param props The secret.
 * @returns The card.
 */
export function SecretValue({ detail }: ISecretDetailProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const { value, isPending, error, reveal, hide } = useRevealedValue(detail);
  const canReveal = detail.rights.includes("reveal");
  const isShown = value !== undefined;
  const button = canReveal && (
    <Button isLoading={isPending} onClick={isShown ? hide : reveal}>
      {isShown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      {t.fixed(isShown ? "valueHide" : "valueReveal")}
    </Button>
  );
  return (
    <Card>
      <CardHeader titleAs="h2" title={t.fixed("valueTitle")} actions={button} />
      <CardContent className="flex flex-col gap-3">
        {error !== null && (
          <Alert tone="danger" role="alert" title={t.fixed("valueFailed")}>
            {describe(error)}
          </Alert>
        )}
        <SecretValueText value={value} />
        <Text size="sm" tone="muted">
          {t.fixed(canReveal ? "valueHint" : "valueNoRight")}
        </Text>
      </CardContent>
    </Card>
  );
}
