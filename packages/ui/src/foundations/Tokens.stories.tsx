import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";

const meta = {
  title: "Foundations/Tokens",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-10">
      <h2 className="text-lg font-display font-medium tracking-display">{title}</h2>
      <p className="mb-4 text-base text-fg-muted">{description}</p>
      {children}
    </section>
  );
}

function Swatch({ name, className }: { name: string; className: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className={`h-14 rounded-lg border border-border ${className}`} />
      <code className="font-mono text-sm text-fg-muted">{name}</code>
    </div>
  );
}

const groups: { title: string; description: string; swatches: [string, string][] }[] = [
  {
    title: "Surfaces",
    description: "Back to front: canvas, surface, raised. Sunken and field for recessed areas and inputs.",
    swatches: [
      ["canvas", "bg-canvas"],
      ["surface", "bg-surface"],
      ["surface-raised", "bg-surface-raised"],
      ["surface-sunken", "bg-surface-sunken"],
      ["field", "bg-field"],
      ["control", "bg-control"],
      ["hover", "bg-hover"],
      ["active", "bg-active"],
    ],
  },
  {
    title: "Text and lines",
    description: "fg-subtle is for icons and placeholders only; it does not meet text contrast.",
    swatches: [
      ["fg", "bg-fg"],
      ["fg-muted", "bg-fg-muted"],
      ["fg-subtle", "bg-fg-subtle"],
      ["border", "bg-border"],
      ["border-strong", "bg-border-strong"],
      ["border-subtle", "bg-border-subtle"],
    ],
  },
  {
    title: "Primary",
    description: "Ink for the main action of a view: ink on paper, paper on ink in dark mode.",
    swatches: [
      ["primary", "bg-primary"],
      ["primary-hover", "bg-primary-hover"],
      ["on-primary", "bg-on-primary"],
    ],
  },
  {
    title: "Accent",
    description:
      "Orange, for what you act on: focus, checked controls, the active tab, links, selection. Not a fill behind text. Override --fui-accent* to rebrand a product.",
    swatches: [
      ["accent", "bg-accent"],
      ["accent-hover", "bg-accent-hover"],
      ["accent-subtle", "bg-accent-subtle"],
      ["accent-fg", "bg-accent-fg"],
    ],
  },
  {
    title: "Data",
    description: "Chalkboard green, for what you read: charts, progress, status, informational badges.",
    swatches: [
      ["data", "bg-data"],
      ["data-muted", "bg-data-muted"],
      ["data-subtle", "bg-data-subtle"],
      ["data-fg", "bg-data-fg"],
    ],
  },
  {
    title: "Spectrum",
    description: "Mint to chalkboard with one orange step, used in hard-edged bands (the spectrum utility).",
    swatches: [
      ["spectrum-1", "bg-spectrum-1"],
      ["spectrum-2", "bg-spectrum-2"],
      ["spectrum-3", "bg-spectrum-3"],
      ["spectrum-4", "bg-spectrum-4"],
      ["spectrum-5", "bg-spectrum-5"],
    ],
  },
  {
    title: "Status",
    description: "Solid for indicators, subtle for backgrounds, fg for text on subtle backgrounds.",
    swatches: [
      ["success", "bg-success"],
      ["success-subtle", "bg-success-subtle"],
      ["warning", "bg-warning"],
      ["warning-subtle", "bg-warning-subtle"],
      ["danger", "bg-danger"],
      ["danger-subtle", "bg-danger-subtle"],
      ["info", "bg-info"],
      ["info-subtle", "bg-info-subtle"],
    ],
  },
];

export const Colors: Story = {
  render: () => (
    <div className="max-w-5xl">
      {groups.map((group) => (
        <Section key={group.title} title={group.title} description={group.description}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {group.swatches.map(([name, className]) => (
              <Swatch key={name} name={name} className={className} />
            ))}
          </div>
        </Section>
      ))}
    </div>
  ),
};

const sizes = [
  ["text-4xl", "36px"],
  ["text-3xl", "30px"],
  ["text-2xl", "24px"],
  ["text-xl", "20px"],
  ["text-lg", "17px"],
  ["text-md", "15px"],
  ["text-base", "14px (body)"],
  ["text-sm", "13px"],
  ["text-xs", "12px"],
] as const;

export const Typography: Story = {
  render: () => (
    <Section
      title="Type scale"
      description="Product-UI scale with a 14px body. Headings in Geist, body in Inter."
    >
      <div className="flex flex-col gap-3">
        {sizes.map(([className, size]) => (
          <div key={className} className="flex items-baseline gap-6">
            <code className="w-28 shrink-0 font-mono text-sm text-fg-muted">{className}</code>
            <span className="w-24 shrink-0 text-sm text-fg-muted">{size}</span>
            <span className={`${className} font-display font-medium tracking-display`}>
              Governed AI for every team
            </span>
          </div>
        ))}
      </div>
    </Section>
  ),
};

const shadows = [
  ["shadow-raised", "Buttons, checkboxes, active items: a lit top edge and a soft drop."],
  ["shadow-pressed", "Pressed controls and tracks."],
  ["shadow-sunken", "Inputs and trays."],
  ["shadow-card", "Cards and panels."],
  ["shadow-popover", "Menus, popovers, tooltips."],
  ["shadow-dialog", "Dialogs and sheets."],
] as const;

export const Elevation: Story = {
  render: () => (
    <Section title="Elevation" description="The tactile part of the system: depth instead of heavy borders.">
      <div className="grid max-w-4xl grid-cols-2 gap-6 rounded-2xl bg-canvas p-8 sm:grid-cols-3">
        {shadows.map(([className, description]) => (
          <div key={className} className="flex flex-col gap-3">
            <div className={`h-20 rounded-xl border border-border bg-surface ${className}`} />
            <div>
              <code className="font-mono text-sm text-fg">{className}</code>
              <p className="text-sm text-fg-muted">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  ),
};

export const Radius: Story = {
  render: () => (
    <Section title="Radius" description="Small radii for controls, larger ones for containers.">
      <div className="flex items-end gap-6">
        {["rounded-xs", "rounded-sm", "rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl"].map(
          (radius) => (
            <div key={radius} className="flex flex-col items-center gap-2">
              <div className={`size-16 border border-border-strong bg-surface-sunken ${radius}`} />
              <code className="font-mono text-sm text-fg-muted">{radius}</code>
            </div>
          ),
        )}
      </div>
    </Section>
  ),
};
