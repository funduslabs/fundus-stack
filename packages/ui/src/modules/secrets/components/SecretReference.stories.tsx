import type { Meta, StoryObj } from "@storybook/react-vite";
import { SecretReference } from "./SecretReference.tsx";

const meta: Meta<typeof SecretReference> = {
  title: "Secrets/SecretReference",
  component: SecretReference,
  args: { path: "/payments/db", name: "DATABASE_PASSWORD" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A secret of the internal store that resolves. */
export const Default: IStory = {};

/** A secret in a folder that a secret source backs. */
export const FromSource: IStory = { args: { sourceLabel: "Ops vault" } };

/** A secret in the root folder. */
export const InRoot: IStory = { args: { path: "/", name: "SLACK_BOT_TOKEN" } };

/** The secret was deleted, or never existed. */
export const Missing: IStory = { args: { status: "missing" } };

/** The secret source of the folder does not answer. */
export const SourceUnavailable: IStory = { args: { sourceLabel: "Ops vault", status: "sourceUnavailable" } };

/** The viewer may not list the folder: only the path shows. */
export const NoAccess: IStory = { args: { status: "noAccess" } };

/** The product still looks the secret up. */
export const Unknown: IStory = { args: { sourceLabel: "Ops vault", status: "unknown" } };

/** A long path is cut off where the chip runs out of room. */
export const LongPath: IStory = {
  args: { path: "/customers/emea/payments/databases/primary", name: "READ_REPLICA_PASSWORD" },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
};

/** Every status side by side. */
export const Statuses: IStory = {
  render: (args) => (
    <div className="flex flex-col items-start gap-2">
      <SecretReference {...args} />
      <SecretReference {...args} sourceLabel="Ops vault" />
      <SecretReference {...args} status="missing" />
      <SecretReference {...args} sourceLabel="Ops vault" status="sourceUnavailable" />
      <SecretReference {...args} status="noAccess" />
    </div>
  ),
};

/** The statuses in German. */
export const InGerman: IStory = { ...Statuses, globals: { language: "de" } };
