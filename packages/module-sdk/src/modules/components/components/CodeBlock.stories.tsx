import type { Meta, StoryObj } from "@storybook/react-vite";
import { CodeBlock } from "./CodeBlock.tsx";

const meta: Meta<typeof CodeBlock> = {
  title: "Components/CodeBlock",
  component: CodeBlock,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
  args: {
    code: `{
  "type": "policy.published",
  "source": "fundus-gateway",
  "tenantId": "ten_acme",
  "data": { "policyId": "pol_01JD8Z" }
}`,
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Command: IStory = { args: { code: "docker run -p 8080:8080 ghcr.io/funduslabs/gateway" } };

export const NotCopyable: IStory = { args: { isCopyable: false } };
