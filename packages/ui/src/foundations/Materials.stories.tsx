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
 * Every surface is one of four materials, all lit from above. Components use
 * these utilities, so products can build new UI that fits:
 * `surface-chassis`, `panel-sheen` + `shadow-card`, `shadow-sunken`,
 * `key-sheen` + `shadow-raised`, plus `engraved-t` / `engraved-b`,
 * `label-caps` and `led`.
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
        <h2 className="text-md font-semibold">{name}</h2>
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
          <div className="surface-chassis h-40 rounded-xl border border-border-subtle" />
          <p className="text-sm text-fg-muted">
            The canvas behind everything: a faint vertical gradient and fine grain. Turn the grain off with
            the Texture toolbar switch or <code className="font-mono">--fui-texture: none</code>.
          </p>
        </Material>

        <Material name="Panel" utility="panel-sheen shadow-card">
          <div className="panel-sheen flex h-40 flex-col rounded-xl border border-border bg-surface shadow-card">
            <div className="flex-1 p-4">
              <p className="label-caps">Panel</p>
              <p className="mt-1 text-base">Cards, dialogs, menus, the content panel.</p>
            </div>
            <div className="engraved-t rounded-b-xl bg-surface-sunken/60 px-4 py-2.5 text-sm text-fg-muted">
              Engraved divider above this footer
            </div>
          </div>
          <p className="text-sm text-fg-muted">A plate on the chassis: light top edge, soft drop shadow.</p>
        </Material>

        <Material name="Well" utility="shadow-sunken">
          <div className="panel-sheen flex h-40 flex-col justify-center gap-4 rounded-xl border border-border bg-surface p-5 shadow-card">
            <Input aria-label="Search" placeholder="Search" />
            <div className="flex items-center gap-4">
              <SegmentedControl aria-label="Range" defaultValue="7d" size="sm">
                <SegmentedControlItem value="24h">24h</SegmentedControlItem>
                <SegmentedControlItem value="7d">7d</SegmentedControlItem>
              </SegmentedControl>
              <Switch aria-label="Enabled" defaultChecked />
            </div>
          </div>
          <p className="text-sm text-fg-muted">Recessed into a panel: inner shadow and a lit lip below.</p>
        </Material>

        <Material name="Key" utility="key-sheen shadow-raised">
          <div className="panel-sheen flex h-40 flex-wrap items-center justify-center gap-3 rounded-xl border border-border bg-surface p-5 shadow-card">
            <Button>Secondary</Button>
            <Button variant="primary">Primary</Button>
            <Kbd>⌘</Kbd>
            <Badge>Neutral</Badge>
          </div>
          <p className="text-sm text-fg-muted">
            Something you press: sheen, light edge, sinks 1px when pressed.
          </p>
        </Material>

        <Material name="LEDs" utility="led">
          <div className="panel-sheen flex h-40 flex-col justify-center gap-3 rounded-xl border border-border bg-surface p-5 shadow-card">
            <StatusIndicator tone="success" live>
              Live
            </StatusIndicator>
            <StatusIndicator tone="warning">Degraded latency</StatusIndicator>
            <StatusIndicator tone="danger">Server unreachable</StatusIndicator>
          </div>
          <p className="text-sm text-fg-muted">
            Status lights for live states, via StatusIndicator. Badges use a flat dot.
          </p>
        </Material>

        <Material name="Readout" utility="Readout">
          <div className="panel-sheen grid h-40 grid-cols-2 content-center gap-4 rounded-xl border border-border bg-surface p-5 shadow-card">
            <Readout label="Requests / s" value="312" />
            <Readout label="p95" value="184" unit="ms" />
          </div>
          <p className="text-sm text-fg-muted">
            A recessed display for live numbers, in tabular mono figures.
          </p>
        </Material>
      </div>
    </div>
  ),
};
