import { EmptyState } from "@fundusstack/ui";
import { LockKeyhole } from "lucide-react";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { SecretShell } from "./SecretShell.tsx";

/**
 * Says that there is no secret at the address, or none the user may see.
 *
 * @returns The page.
 */
export function MissingSecret(): JSX.Element {
  const t = useSecretsText();
  return (
    <SecretShell path="/" title={t("title")}>
      <EmptyState icon={<LockKeyhole />} title={t("detailMissing")} />
    </SecretShell>
  );
}
