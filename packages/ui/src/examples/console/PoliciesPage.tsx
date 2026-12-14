import { Plus } from "lucide-react";
import { useState, type JSX } from "react";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { Card, CardContent, CardFooter, CardHeader } from "../../components/Card.tsx";
import { CodeBlock } from "../../components/CodeBlock.tsx";
import { DescriptionList } from "../../components/DescriptionList.tsx";
import { SegmentedControl, SegmentedControlItem } from "../../components/SegmentedControl.tsx";
import { Code } from "../../components/Typography.tsx";
import { Page, PageHeader } from "../../layouts/Page.tsx";
import { cedarPolicy, policies, policyModeLabel, policyModeTone } from "./data.ts";

const yamlPolicy = `name: No write tools outside business hours
effect: forbid
match:
  action: call_tool
  resource.access: write
when:
  any:
    - time.hour: { lt: 7 }
    - time.hour: { gte: 20 }
    - time.weekday: { in: [6, 7] }
unless:
  approval.status: approved`;

export function PoliciesPage(): JSX.Element {
  const [selectedId, setSelectedId] = useState(policies[0]?.id ?? "");
  const [format, setFormat] = useState("cedar");
  const selected = policies.find((policy) => policy.id === selectedId) ?? policies[0];

  return (
    <Page>
      <PageHeader
        title="Policies"
        description="Rules that decide which agent may call which tool, when, and on whose behalf. Policies are evaluated in order; the first forbid wins."
        actions={
          <Button variant="primary">
            <Plus /> New policy
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ul className="flex flex-col gap-3" aria-label="Policies">
          {policies.map((policy) => (
            <li key={policy.id}>
              <button
                type="button"
                aria-current={policy.id === selectedId ? "true" : undefined}
                onClick={() => setSelectedId(policy.id)}
                className="flex w-full flex-col gap-2 rounded-xl border border-border bg-surface p-4 text-start shadow-card transition-[border-color,box-shadow] hover:border-border-strong focus-ring aria-[current=true]:border-accent aria-[current=true]:inset-ring-1 aria-[current=true]:inset-ring-accent"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="text-md font-display font-medium tracking-display">{policy.name}</span>
                  <Badge tone={policyModeTone[policy.mode]} className="shrink-0">
                    {policyModeLabel[policy.mode]}
                  </Badge>
                </span>
                <span className="text-base text-fg-muted">{policy.description}</span>
                <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
                  <span>{policy.scope}</span>
                  <span className="tabular-nums">{policy.decisions24h.toLocaleString("en")} decisions</span>
                  <span className="tabular-nums">{policy.blocked24h.toLocaleString("en")} blocked</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {selected && (
          <Card>
            <CardHeader
              title={selected.name}
              description={selected.description}
              titleAs="h2"
              actions={<Badge tone={policyModeTone[selected.mode]}>{policyModeLabel[selected.mode]}</Badge>}
            />
            <CardContent className="flex flex-col gap-5">
              <DescriptionList
                items={[
                  { term: "Policy ID", details: <Code>{selected.id}</Code> },
                  { term: "Applies to", details: selected.scope },
                  { term: "Last edited", details: `${selected.editedAt} by ${selected.editedBy}` },
                  {
                    term: "Last 24 hours",
                    details: `${selected.decisions24h.toLocaleString("en")} decisions, ${selected.blocked24h.toLocaleString("en")} blocked`,
                  },
                ]}
              />
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold">Definition</h3>
                  <SegmentedControl aria-label="Format" size="sm" value={format} onValueChange={setFormat}>
                    <SegmentedControlItem value="cedar">Cedar</SegmentedControlItem>
                    <SegmentedControlItem value="yaml">YAML</SegmentedControlItem>
                  </SegmentedControl>
                </div>
                <CodeBlock code={format === "cedar" ? cedarPolicy : yamlPolicy} copyLabel="Copy policy" />
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button>Simulate</Button>
              <Button variant="primary">Edit policy</Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </Page>
  );
}
