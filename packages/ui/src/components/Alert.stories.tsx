import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./Alert.tsx";
import { Button } from "./Button.tsx";

const meta = {
  title: "Data display/Alert",
  component: Alert,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
  args: {
    tone: "info",
    title: "Observe mode is on",
    children: "Policies are evaluated and logged, but no request is blocked.",
  },
  argTypes: { tone: { control: "select", options: ["neutral", "info", "success", "warning", "danger"] } },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert tone="neutral" title="Read-only">
        You can view this tenant, but not change it.
      </Alert>
      <Alert tone="info" title="Maintenance on Sunday">
        The gateway restarts between 02:00 and 02:15 UTC.
      </Alert>
      <Alert tone="success" title="SSO configured">
        Members now sign in with Microsoft Entra ID.
      </Alert>
      <Alert tone="warning" title="Client secret expires in 7 days">
        Renew the client secret of the identity provider to avoid sign-in failures.
      </Alert>
      <Alert tone="danger" title="Server unreachable">
        jira has not responded for 5 hours.
      </Alert>
    </div>
  ),
};

export const WithActions: Story = {
  args: {
    tone: "warning",
    title: "3 tools changed their schema",
    children: "Review the changes before agents can use them again.",
    actions: (
      <>
        <Button size="sm" variant="primary">
          Review changes
        </Button>
        <Button size="sm" variant="ghost">
          Later
        </Button>
      </>
    ),
    onDismiss: () => {},
  },
};

export const TitleOnly: Story = {
  args: { tone: "success", title: "All changes saved", children: undefined },
};
