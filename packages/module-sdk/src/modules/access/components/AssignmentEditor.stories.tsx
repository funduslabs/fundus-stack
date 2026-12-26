import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Badge } from "../../components/components/Badge.tsx";
import { Button } from "../../components/components/Button.tsx";
import { Link } from "../../components/components/Link.tsx";
import { AssignmentEditor } from "./AssignmentEditor.tsx";

const meta: Meta<typeof AssignmentEditor> = {
  title: "Access/AssignmentEditor",
  component: AssignmentEditor,
  decorators: [(Story) => <div className="w-[40rem]">{Story()}</div>],
  args: {
    title: "Permissions",
    empty: "No permissions given directly.",
    items: [
      { id: "notes.use", label: "Use notes", code: "notes.use" },
      { id: "platform.view_directory", label: "View the directory", code: "platform.view_directory" },
    ],
    options: [
      { value: "platform.manage_users", label: "Manage users", description: "platform.manage_users" },
      { value: "platform.manage_teams", label: "Manage teams", description: "platform.manage_teams" },
    ],
    pickerLabel: "Permission to add",
    pickerPlaceholder: "Select a permission",
    canManage: true,
    isBusy: false,
    onAdd: fn(),
    onRemove: fn(),
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The permissions of a principal, with a picker for more. */
export const Default: IStory = {};

/** Nothing is given yet. */
export const Empty: IStory = { args: { items: [] } };

/** For someone who may only look. */
export const ReadOnly: IStory = { args: { canManage: false } };

/** While a change is sent. */
export const Busy: IStory = { args: { isBusy: true } };

/** Who has a right on something: links, a further column, one that is inherited, and a button of the product. */
export const Principals: IStory = {
  render: (args) => (
    <AssignmentEditor
      title="Access"
      description="Rights apply to every folder below."
      empty="Nobody has a right on this folder."
      items={[
        { id: "1", label: "Amara Okafor", link: <Link href="#amara">Amara Okafor</Link>, right: "Reveal" },
        {
          id: "2",
          label: "Platform",
          link: <Link href="#platform">Platform</Link>,
          right: "Manage",
          canRemove: false,
        },
      ]}
      columns={[{ id: "right", header: "Right", cell: (item) => <Badge>{item.right}</Badge> }]}
      canManage
      isBusy={false}
      onRemove={args.onRemove}
      actions={<Button>Give access</Button>}
    />
  ),
};

/** The texts in German. */
export const InGerman: IStory = { globals: { language: "de" } };
