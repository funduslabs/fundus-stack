import type { Meta, StoryObj } from "@storybook/react-vite";
import { CodeBlock } from "./CodeBlock.tsx";

const meta = {
  title: "Components/CodeBlock",
  component: CodeBlock,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
  args: {
    code: `{
  "type": "policy.published",
  "source": "fundus-mcp-gateway",
  "tenantId": "ten_acme",
  "data": { "policyId": "pol_01JD8Z" }
}`,
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Command: Story = { args: { code: "docker run -p 8080:8080 ghcr.io/funduslabs/mcp-gateway" } };

export const NotCopyable: Story = { args: { copyable: false } };
