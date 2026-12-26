import { Plus } from "lucide-react";
import { useState, type JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Page, PageHeader } from "../../components/components/Page.tsx";
import { POLICIES } from "../constants/POLICIES.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { PolicyDetailCard } from "./PolicyDetailCard.tsx";
import { PolicyListItem } from "./PolicyListItem.tsx";

/**
 * The page of the example console that lists the policies and shows the selected one.
 *
 * @returns The page.
 */
export function PoliciesPage(): JSX.Element {
  const t = useConsoleText();
  const [selectedId, setSelectedId] = useState<string>(POLICIES[0].id);
  const selected = POLICIES.find((policy) => policy.id === selectedId) ?? POLICIES[0];
  function handleSelect(id: string): void {
    setSelectedId(id);
  }
  return (
    <Page>
      <PageHeader
        title={t("console.policiesPage.policies")}
        description={t("console.policiesPage.rulesThatDecideWhichAgent")}
        actions={
          <Button variant="primary">
            <Plus /> {t("console.policiesPage.newPolicy")}
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ul className="flex flex-col gap-3" aria-label={t("console.policiesPage.policies")}>
          {POLICIES.map((policy) => (
            <li key={policy.id}>
              <PolicyListItem policy={policy} isSelected={policy.id === selectedId} onSelect={handleSelect} />
            </li>
          ))}
        </ul>
        <PolicyDetailCard policy={selected} />
      </div>
    </Page>
  );
}
