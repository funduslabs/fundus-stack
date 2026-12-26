import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SecretReplaceForm } from "./SecretReplaceForm.tsx";

const meta: Meta<typeof SecretReplaceForm> = {
  title: "Secrets/SecretReplaceForm",
  component: SecretReplaceForm,
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
  args: { onSubmit: fn(), onCancel: fn() },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The value starts empty; the old one is never shown. */
export const Default: IStory = {};

/** The value is being replaced. */
export const Submitting: IStory = { args: { isSubmitting: true } };

/** The product could not replace the value. */
export const WithError: IStory = { args: { error: "Someone replaced the value in the meantime." } };

/** The texts in German. */
export const InGerman: IStory = { globals: { language: "de" } };
