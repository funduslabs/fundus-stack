import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Badge } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { CodeBlock } from "../components/CodeBlock.tsx";
import { Kbd } from "../components/Kbd.tsx";
import { Code } from "../components/Typography.tsx";

/**
 * Everything a typeface has to handle in a product UI, on one page. Switch
 * the display face with the "Display" toolbar button and themes with the theme button.
 */
const meta = {
  title: "Foundations/Type specimen",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_minmax(0,1fr)] items-baseline gap-6 border-b border-border-subtle py-4 last:border-b-0">
      <span className="text-sm text-fg-muted">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="label-caps mb-2">{title}</h2>
      <div className="rounded-xl border border-border bg-surface px-6">{children}</div>
    </section>
  );
}

const sample = "Governed AI for every team";
const paragraph =
  "Every request an agent makes is checked against the policies of its tenant before it reaches a tool. Decisions are logged with actor, resource and time, so security teams can review what happened — and why — without asking engineering.";

export const Specimen: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl py-4">
      <Section title="Headings">
        <Row label="text-4xl · 500">
          <p className="text-4xl font-display font-medium tracking-display">{sample}</p>
        </Row>
        <Row label="text-3xl · 500">
          <p className="text-3xl font-display font-medium tracking-display">{sample}</p>
        </Row>
        <Row label="text-2xl · 500">
          <p className="text-2xl font-display font-medium tracking-display">{sample}</p>
        </Row>
        <Row label="text-xl · 500">
          <p className="text-xl font-display font-medium tracking-display">{sample}</p>
        </Row>
        <Row label="text-lg · 500">
          <p className="font-display text-lg font-medium">{sample}</p>
        </Row>
        <Row label="text-md · 500">
          <p className="font-display text-md font-medium">{sample}</p>
        </Row>
      </Section>

      <Section title="Body">
        <Row label="text-md · 400">
          <p className="max-w-[65ch] text-md">{paragraph}</p>
        </Row>
        <Row label="text-base · 400">
          <p className="max-w-[65ch] text-base">{paragraph}</p>
        </Row>
        <Row label="text-base · muted">
          <p className="max-w-[65ch] text-base text-fg-muted">{paragraph}</p>
        </Row>
        <Row label="text-sm · 400">
          <p className="max-w-[65ch] text-sm">{paragraph}</p>
        </Row>
        <Row label="text-xs · 400">
          <p className="max-w-[65ch] text-xs">{paragraph}</p>
        </Row>
      </Section>

      <Section title="Weights at 14px">
        {(
          [
            ["400 regular", "font-normal"],
            ["500 medium", "font-medium"],
            ["600 semibold", "font-semibold"],
            ["700 bold", "font-bold"],
          ] as const
        ).map(([label, className]) => (
          <Row key={label} label={label}>
            <p className={`text-base ${className}`}>
              The quick brown fox jumps over the lazy dog. Ärger über Öl & Übermaß — 0123456789
            </p>
          </Row>
        ))}
      </Section>

      <Section title="Numbers">
        <Row label="Proportional">
          <div className="flex flex-col text-base">
            <span>1,111,111.11</span>
            <span>8,880,888.88</span>
          </div>
        </Row>
        <Row label="Tabular">
          <div className="flex flex-col text-base tabular-nums">
            <span>1,111,111.11</span>
            <span>8,880,888.88</span>
          </div>
        </Row>
        <Row label="Stats">
          <div className="flex flex-wrap items-baseline gap-8">
            <span className="text-3xl font-display font-medium tracking-display tabular-nums">21,920</span>
            <span className="text-2xl font-display font-medium tracking-display tabular-nums">184 ms</span>
            <span className="font-display text-xl font-medium tabular-nums">99.98%</span>
            <Badge tone="success">+12.4%</Badge>
            <Badge tone="danger">−3.1%</Badge>
          </div>
        </Row>
        <Row label="Dates & times">
          <p className="text-base tabular-nums">
            27 Nov 2026, 14:58:12 UTC · 2026-11-27T14:58:12Z · Mon–Fri 07:00–20:00
          </p>
        </Row>
      </Section>

      <Section title="Characters that get confused">
        <Row label="Display">
          <p className="font-display text-lg">
            Il1| O0o rn m cl d 5S 2Z 8B — “quotes” ‘single’ (brackets) [square] {"{curly}"}
          </p>
        </Row>
        <Row label="Sans">
          <p className="text-lg">
            Il1| O0o rn m cl d 5S 2Z 8B — “quotes” ‘single’ (brackets) [square] {"{curly}"}
          </p>
        </Row>
        <Row label="Mono">
          <p className="font-mono text-lg">
            Il1| O0o rn m cl d 5S 2Z 8B — "quotes" (brackets) [square] {"{curly}"}
          </p>
        </Row>
      </Section>

      <Section title="Mono">
        <Row label="Inline in text">
          <p className="text-base">
            Events use the type <Code>tool_call.blocked</Code>, the ID <Code>evt_01JDA0E9D1E2</Code> and carry
            the tenant in <Code>tenantId</Code>.
          </p>
        </Row>
        <Row label="IDs & keys">
          <div className="flex flex-col gap-1 font-mono text-sm">
            <span>srv_01JD8Z6K4M2Q · pol_01JD9A2B3C4D · usr_01JDA0B6X1Y2</span>
            <span className="text-fg-muted">fnd_live_7Hq2Lw9X0aRkIl1O0 · sha256:9f86d081884c7d65</span>
          </div>
        </Row>
        <Row label="Code block">
          <CodeBlock
            code={`forbid (principal, action == Action::"call_tool", resource)
when { resource.access == "write" && context.time.hour >= 20 }
unless { context.approval.status == "approved" };`}
          />
        </Row>
      </Section>

      <Section title="In components">
        <Row label="Controls">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary">Connect server</Button>
            <Button>Cancel</Button>
            <Button size="sm" variant="ghost">
              Search <Kbd>⌘K</Kbd>
            </Button>
            <Badge tone="accent">Observe mode</Badge>
            <Badge tone="warning" dot>
              Degraded
            </Badge>
          </div>
        </Row>
        <Row label="Uppercase label">
          <p className="label-caps">Gateway · Access · Settings</p>
        </Row>
        <Row label="German">
          <p className="max-w-[65ch] text-base">
            Jede Anfrage eines Agenten wird vor dem Werkzeugaufruf gegen die Richtlinien des Mandanten
            geprüft. Entscheidungen werden mit Akteur, Ressource und Zeitpunkt protokolliert.
          </p>
        </Row>
      </Section>
    </div>
  ),
};
