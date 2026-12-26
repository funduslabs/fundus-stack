import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SecretCreateForm } from "./SecretCreateForm.tsx";

const meta: Meta<typeof SecretCreateForm> = {
  title: "Secrets/SecretCreateForm",
  component: SecretCreateForm,
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
  args: { path: "/payments/db", onSubmit: fn() },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The name comes from what the consumer calls the secret. */
export const Default: IStory = { args: { suggestedName: "DATABASE_PASSWORD", onCancel: fn() } };

/** Without a suggested name and without "Cancel". */
export const Empty: IStory = {};

/** The secret is being created. */
export const Submitting: IStory = { args: { suggestedName: "DATABASE_PASSWORD", isSubmitting: true } };

/** The product could not create the secret. */
export const WithError: IStory = {
  args: {
    suggestedName: "DATABASE_PASSWORD",
    error: "A secret named DATABASE_PASSWORD already exists in this folder.",
    onCancel: fn(),
  },
};

/** The form in German. */
export const InGerman: IStory = { ...Default, globals: { language: "de" } };
