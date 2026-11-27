import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Badge } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { Input } from "../components/Input.tsx";
import { Kbd } from "../components/Kbd.tsx";
import { Readout } from "../components/Readout.tsx";
import { SegmentedControl, SegmentedControlItem } from "../components/SegmentedControl.tsx";
import { StatusIndicator } from "../components/StatusIndicator.tsx";
import { Switch } from "../components/Switch.tsx";

/**
 * Every surface is one of four flat materials. Hierarchy comes from fills and
 * hairlines, not light and shadow; only floating panels cast a soft shadow.
 * Components use these utilities, so products can build new UI that fits:
 * `surface-chassis`, `bg-surface` + `border`, `bg-field` / `bg-surface-sunken`,
 * `bg-control`, plus `rule-t` / `rule-b`, `label-caps`, `led` and `spectrum`.
 */
const meta = {
  title: "Foundations/Materials",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

function Material({ name, utility, children }: { name: string; utility: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-md font-medium">{name}</h2>
        <code className="font-mono text-xs text-fg-muted">{utility}</code>
      </div>
      {children}
    </div>
  );
}

export const Overview: Story = {
  render: () => (
    <div className="surface-chassis min-h-dvh p-8">
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
        <Material name="Chassis" utility="surface-chassis">
          <div className="surface-chassis h-40 rounded-xl border border-border" />
          <p className="text-sm text-fg-muted">
            The canvas behind everything: warm paper in light mode, near-black in dark mode. An optional grain
            is available through <code className="font-mono">--fui-texture: var(--fui-grain)</code>.
          </p>
        </Material>

        <Material name="Panel" utility="bg-surface border">
          <div className="flex h-40 flex-col rounded-xl border border-border bg-surface">
            <div className="flex-1 p-4">
              <p className="label-caps">Panel</p>
              <p className="mt-1 text-base">Cards, dialogs, menus, the content panel.</p>
            </div>
            <div className="rule-t rounded-b-xl bg-surface-sunken/60 px-4 py-2.5 text-sm text-fg-muted">
              Hairline divider above this footer
            </div>
          </div>
          <p className="text-sm text-fg-muted">A sheet on the canvas: a lighter fill and a hairline edge.</p>
        </Material>

        <Material name="Well" utility="bg-field / bg-surface-sunken">
          <div className="flex h-40 flex-col justify-center gap-4 rounded-xl border border-border bg-surface p-5">
            <Input aria-label="Search" placeholder="Search" />
            <div className="flex items-center gap-4">
              <SegmentedControl aria-label="Range" defaultValue="7d" size="sm">
                <SegmentedControlItem value="24h">24h</SegmentedControlItem>
                <SegmentedControlItem value="7d">7d</SegmentedControlItem>
              </SegmentedControl>
              <Switch aria-label="Enabled" defaultChecked />
            </div>
          </div>
          <p className="text-sm text-fg-muted">Where you type or read values: a field fill and a hairline.</p>
        </Material>

        <Material name="Key" utility="bg-control / bg-primary">
          <div className="flex h-40 flex-wrap items-center justify-center gap-3 rounded-xl border border-border bg-surface p-5">
            <Button>Secondary</Button>
            <Button variant="primary">Primary</Button>
            <Kbd>⌘</Kbd>
            <Badge>Neutral</Badge>
          </div>
          <p className="text-sm text-fg-muted">
            Something you press. Primary actions are ink on paper (paper on ink in dark mode).
          </p>
        </Material>

        <Material name="Status pixels" utility="led">
          <div className="flex h-40 flex-col justify-center gap-3 rounded-xl border border-border bg-surface p-5">
            <StatusIndicator tone="success" live>
              Live
            </StatusIndicator>
            <StatusIndicator tone="warning">Degraded latency</StatusIndicator>
            <StatusIndicator tone="danger">Server unreachable</StatusIndicator>
          </div>
          <p className="text-sm text-fg-muted">Small flat squares for live states, via StatusIndicator.</p>
        </Material>

        <Material name="Readout" utility="Readout">
          <div className="grid h-40 grid-cols-2 content-center gap-4 rounded-xl border border-border bg-surface p-5">
            <Readout label="Requests / s" value="312" />
            <Readout label="p95" value="184" unit="ms" />
          </div>
          <p className="text-sm text-fg-muted">A display for live numbers, in tabular mono figures.</p>
        </Material>

        <Material name="Spectrum" utility="spectrum">
          <div className="flex h-40 flex-col justify-end overflow-hidden rounded-xl border border-border bg-surface">
            <div className="grid flex-1 grid-cols-5">
              {[1, 2, 3, 4, 5].map((step) => (
                <div
                  key={step}
                  className="flex items-end p-2"
                  style={{ background: `var(--fui-spectrum-${step})` }}
                >
                  <code className="rounded-xs bg-white px-1 font-mono text-xs text-black">{step}</code>
                </div>
              ))}
            </div>
            <div className="spectrum h-1.5" />
          </div>
          <p className="text-sm text-fg-muted">
            Mint to chalkboard green with one orange step, in hard-edged bands. Use it sparingly: a top band,
            a marker, an illustration. Never as a soft blur or behind text.
          </p>
        </Material>
      </div>
    </div>
  ),
};
