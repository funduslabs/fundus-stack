import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs.tsx";

const meta = {
  title: "Navigation/Tabs",
  component: Tabs,
  decorators: [(Story) => <div className="w-[32rem]">{Story()}</div>],
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Underline: Story = {
  render: () => (
    <Tabs defaultValue="tools">
      <TabsList aria-label="Server sections">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="tools">
          Tools <Badge>24</Badge>
        </TabsTrigger>
        <TabsTrigger value="policies">Policies</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings" disabled>
          Settings
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-fg-muted">
        Health, latency and usage of this server.
      </TabsContent>
      <TabsContent value="tools" className="text-fg-muted">
        24 tools, 3 of them write data.
      </TabsContent>
      <TabsContent value="policies" className="text-fg-muted">
        Policies that apply to this server.
      </TabsContent>
      <TabsContent value="activity" className="text-fg-muted">
        Recent calls and decisions.
      </TabsContent>
    </Tabs>
  ),
};

export const Segmented: Story = {
  render: () => (
    <Tabs defaultValue="json">
      <TabsList variant="segmented" aria-label="Format">
        <TabsTrigger value="json">JSON</TabsTrigger>
        <TabsTrigger value="yaml">YAML</TabsTrigger>
        <TabsTrigger value="cedar">Cedar</TabsTrigger>
      </TabsList>
      <TabsContent value="json" className="text-fg-muted">
        JSON view
      </TabsContent>
      <TabsContent value="yaml" className="text-fg-muted">
        YAML view
      </TabsContent>
      <TabsContent value="cedar" className="text-fg-muted">
        Cedar view
      </TabsContent>
    </Tabs>
  ),
};
