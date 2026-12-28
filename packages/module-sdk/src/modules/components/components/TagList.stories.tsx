import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "./Field.tsx";
import { TagList } from "./TagList.tsx";

const meta: Meta<typeof TagList> = {
  title: "Forms/TagList",
  component: TagList,
  decorators: [
    (Story) => (
      <div className="w-80">
        <Field label="Inherited roles">{Story()}</Field>
      </div>
    ),
  ],
  args: {
    options: [
      { value: "auditor", label: "Auditor", description: "from Engineering" },
      { value: "developer", label: "Developer", description: "from Platform" },
    ],
    emptyText: "None",
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Empty: IStory = { args: { options: [] } };
