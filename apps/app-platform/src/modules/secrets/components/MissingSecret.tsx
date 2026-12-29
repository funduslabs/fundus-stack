import { EmptyState } from "@fundusstack/module-sdk/components";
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
    <SecretShell path="/" title={t.fixed("title")}>
      <EmptyState icon={<LockKeyhole />} title={t.fixed("detailMissing")} />
    </SecretShell>
  );
}
