import type { Meta, StoryObj } from "@storybook/react-vite";
import { Ellipsis, TriangleAlert } from "lucide-react";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { Card, CardContent, CardFooter, CardHeader } from "./Card.tsx";
import { IconButton } from "./IconButton.tsx";
import { Progress } from "./Progress.tsx";

const meta: Meta<typeof Card> = {
  title: "Data display/Card",
  component: Card,
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: (args) => (
    <Card {...args}>
      <CardHeader
        title="github-production"
        description="Connected 3 weeks ago by Ada Lovelace"
        actions={<IconButton label="Server actions" icon={<Ellipsis />} size="sm" />}
      />
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Badge tone="success" hasDot>
            Healthy
          </Badge>
          <Badge>24 tools</Badge>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-sm text-fg-muted">
            <span>Monthly quota</span>
            <span className="tabular-nums">7,200 / 10,000 calls</span>
          </div>
          <Progress value={72} aria-label="Monthly quota" />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button size="sm">View logs</Button>
        <Button size="sm" variant="primary">
          Open
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const Variants: IStory = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["raised", "outline", "sunken"] as const).map((variant) => (
        <Card key={variant} variant={variant}>
          <CardHeader title={variant} description="Card variant" />
          <CardContent>Content</CardContent>
        </Card>
      ))}
    </div>
  ),
};

export const Stats: IStory = {
  decorators: [(Story) => <div className="w-[40rem]">{Story()}</div>],
  render: () => (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: "Tool calls today", value: "18,402", change: "+12%", tone: "success" as const },
        { label: "Blocked", value: "214", change: "+3%", tone: "warning" as const },
        { label: "Pending approvals", value: "7", change: "−2", tone: "neutral" as const },
      ].map((stat) => (
        <Card key={stat.label} className="p-5">
          <p className="text-sm text-fg-muted">{stat.label}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-display font-medium tracking-display tabular-nums">
              {stat.value}
            </span>
            <Badge tone={stat.tone}>{stat.change}</Badge>
          </div>
        </Card>
      ))}
    </div>
  ),
};

export const Notched: IStory = {
  decorators: [(Story) => <div className="w-[44rem]">{Story()}</div>],
  render: () => (
    <div className="grid grid-cols-2 gap-3">
      {[
        {
          title: "Gateway",
          description: "Every tool call passes one gate, tied to a person and a permission.",
        },
        { title: "Audit trail", description: "Each call leaves a record that compliance can read back." },
      ].map((feature) => (
        <Card key={feature.title} variant="outline" isNotched>
          <CardHeader title={feature.title} description={feature.description} />
          <CardContent>
            <div className="h-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  ),
};

/** A tinted footer carries a notice about the whole card, edge to edge like a dialog footer. */
export const WarningFooter: IStory = {
  render: () => (
    <Card isNotched>
      <CardHeader title="Legacy" description="A product whose version this platform does not support." />
      <CardContent>
        <div className="h-16" />
      </CardContent>
      <CardFooter tone="warning" className="items-start gap-3">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <div className="flex flex-col gap-0.5">
          <p className="font-medium">This product cannot be loaded</p>
          <p className="text-fg-muted">The operator of this installation can update it.</p>
        </div>
      </CardFooter>
    </Card>
  ),
};
