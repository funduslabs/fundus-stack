import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { Button } from "../../components/components/Button.tsx";
import { CodeBlock } from "../../components/components/CodeBlock.tsx";
import { Kbd } from "../../components/components/Kbd.tsx";
import { Code } from "../../components/components/Code.tsx";
import { SpecimenRow } from "./SpecimenRow.tsx";
import { SpecimenSection } from "./SpecimenSection.tsx";

/**
 * Everything a typeface has to handle in a product UI, on one page. Switch
 * the display face with the "Display" toolbar button and themes with the theme button.
 */
const meta: Meta = {
  title: "Foundations/Type specimen",
  parameters: { layout: "padded" },
};

export default meta;

const SAMPLE = "Governed AI for every team";
const PARAGRAPH =
  "Every request an agent makes is checked against the policies of its tenant before it reaches a tool. Decisions are logged with actor, resource and time, so security teams can review what happened — and why — without asking engineering.";
const CONFUSABLES = "Il1| O0o rn m cl d 5S 2Z 8B — “quotes” ‘single’ (brackets) [square] {curly}";
const CODE = `forbid (principal, action == Action::"call_tool", resource)
when { resource.access == "write" && context.time.hour >= 20 }
unless { context.approval.status == "approved" };`;

/** Label and classes of each heading sample. */
const HEADINGS = [
  ["text-4xl · 500", "text-4xl font-display font-medium tracking-display"],
  ["text-3xl · 500", "text-3xl font-display font-medium tracking-display"],
  ["text-2xl · 500", "text-2xl font-display font-medium tracking-display"],
  ["text-xl · 500", "text-xl font-display font-medium tracking-display"],
  ["text-lg · 500", "font-display text-lg font-medium"],
  ["text-md · 500", "font-display text-md font-medium"],
] as const;

/** Label and classes of each body sample. */
const BODY = [
  ["text-md · 400", "max-w-[65ch] text-md"],
  ["text-base · 400", "max-w-[65ch] text-base"],
  ["text-base · muted", "max-w-[65ch] text-base text-fg-muted"],
  ["text-sm · 400", "max-w-[65ch] text-sm"],
  ["text-xs · 400", "max-w-[65ch] text-xs"],
] as const;

/** Label and class of each weight sample. */
const WEIGHTS = [
  ["400 regular", "font-normal"],
  ["500 medium", "font-medium"],
  ["600 semibold", "font-semibold"],
  ["700 bold", "font-bold"],
] as const;

/** Label, classes and text of each sample of confusable characters. */
const CHARACTERS = [
  ["Display", "font-display text-lg", CONFUSABLES],
  ["Sans", "text-lg", CONFUSABLES],
  ["Mono", "font-mono text-lg", 'Il1| O0o rn m cl d 5S 2Z 8B — "quotes" (brackets) [square] {curly}'],
] as const;

function TextSections(): JSX.Element {
  return (
    <>
      <SpecimenSection title="Headings">
        {HEADINGS.map(([label, className]) => (
          <SpecimenRow key={label} label={label}>
            <p className={className}>{SAMPLE}</p>
          </SpecimenRow>
        ))}
      </SpecimenSection>
      <SpecimenSection title="Body">
        {BODY.map(([label, className]) => (
          <SpecimenRow key={label} label={label}>
            <p className={className}>{PARAGRAPH}</p>
          </SpecimenRow>
        ))}
      </SpecimenSection>
      <SpecimenSection title="Weights at 14px">
        {WEIGHTS.map(([label, className]) => (
          <SpecimenRow key={label} label={label}>
            <p className={`text-base ${className}`}>
              The quick brown fox jumps over the lazy dog. Ärger über Öl & Übermaß — 0123456789
            </p>
          </SpecimenRow>
        ))}
      </SpecimenSection>
    </>
  );
}

function NumbersSection(): JSX.Element {
  return (
    <SpecimenSection title="Numbers">
      <SpecimenRow label="Proportional">
        <div className="flex flex-col text-base">
          <span>1,111,111.11</span>
          <span>8,880,888.88</span>
        </div>
      </SpecimenRow>
      <SpecimenRow label="Tabular">
        <div className="flex flex-col text-base tabular-nums">
          <span>1,111,111.11</span>
          <span>8,880,888.88</span>
        </div>
      </SpecimenRow>
      <SpecimenRow label="Stats">
        <div className="flex flex-wrap items-baseline gap-8">
          <span className="text-3xl font-display font-medium tracking-display tabular-nums">21,920</span>
          <span className="text-2xl font-display font-medium tracking-display tabular-nums">184 ms</span>
          <span className="font-display text-xl font-medium tabular-nums">99.98%</span>
          <Badge tone="success">+12.4%</Badge>
          <Badge tone="danger">−3.1%</Badge>
        </div>
      </SpecimenRow>
      <SpecimenRow label="Dates & times">
        <p className="text-base tabular-nums">
          27 Nov 2026, 14:58:12 UTC · 2026-11-27T14:58:12Z · Mon–Fri 07:00–20:00
        </p>
      </SpecimenRow>
    </SpecimenSection>
  );
}

function MonoSection(): JSX.Element {
  return (
    <SpecimenSection title="Mono">
      <SpecimenRow label="Inline in text">
        <p className="text-base">
          Events use the type <Code>tool_call.blocked</Code>, the ID <Code>evt_01JDA0E9D1E2</Code> and carry
          the tenant in <Code>tenantId</Code>.
        </p>
      </SpecimenRow>
      <SpecimenRow label="IDs & keys">
        <div className="flex flex-col gap-1 font-mono text-sm">
          <span>srv_01JD8Z6K4M2Q · pol_01JD9A2B3C4D · usr_01JDA0B6X1Y2</span>
          <span className="text-fg-muted">fnd_live_7Hq2Lw9X0aRkIl1O0 · sha256:9f86d081884c7d65</span>
        </div>
      </SpecimenRow>
      <SpecimenRow label="Code block">
        <CodeBlock code={CODE} />
      </SpecimenRow>
    </SpecimenSection>
  );
}

function ComponentsSection(): JSX.Element {
  return (
    <SpecimenSection title="In components">
      <SpecimenRow label="Controls">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary">Connect server</Button>
          <Button>Cancel</Button>
          <Button size="sm" variant="ghost">
            Search <Kbd>⌘K</Kbd>
          </Button>
          <Badge tone="accent">Observe mode</Badge>
          <Badge tone="warning" hasDot>
            Degraded
          </Badge>
        </div>
      </SpecimenRow>
      <SpecimenRow label="Uppercase label">
        <p className="label-caps">Gateway · Access · Settings</p>
      </SpecimenRow>
      <SpecimenRow label="German">
        <p className="max-w-[65ch] text-base">
          Jede Anfrage eines Agenten wird vor dem Werkzeugaufruf gegen die Richtlinien des Mandanten geprüft.
          Entscheidungen werden mit Akteur, Ressource und Zeitpunkt protokolliert.
        </p>
      </SpecimenRow>
    </SpecimenSection>
  );
}

/** Every text style of the UI, from headings to code. */
export const Specimen: StoryObj<typeof meta> = {
  render: () => (
    <div className="mx-auto max-w-5xl py-4">
      <TextSections />
      <NumbersSection />
      <SpecimenSection title="Characters that get confused">
        {CHARACTERS.map(([label, className, text]) => (
          <SpecimenRow key={label} label={label}>
            <p className={className}>{text}</p>
          </SpecimenRow>
        ))}
      </SpecimenSection>
      <MonoSection />
      <ComponentsSection />
    </div>
  ),
};
