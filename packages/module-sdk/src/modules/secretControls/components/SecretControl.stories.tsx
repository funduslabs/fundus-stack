import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import { fn } from "storybook/test";
import { Field } from "../../components/components/Field.tsx";
import type { ISecretControlProps } from "../interfaces/ISecretControlProps.ts";
import { SecretControl } from "./SecretControl.tsx";
import { SecretCreateForm } from "./SecretCreateForm.tsx";
import { SecretPicker } from "./SecretPicker.tsx";
import { SecretReference } from "./SecretReference.tsx";

/** A control that opens itself, with a picker whose "Create new secret here" shows the form. */
function OpenableControl(args: ISecretControlProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(args.open);
  const [view, setView] = useState("picker");
  function handleOpenChange(isNowOpen: boolean): void {
    setIsOpen(isNowOpen);
    args.onOpenChange(isNowOpen);
  }
  return (
    <SecretControl {...args} open={isOpen} onOpenChange={handleOpenChange} view={view}>
      {view === "picker" ? (
        <SecretPicker
          path="/payments"
          search=""
          entries={[{ kind: "secret", path: "/payments", name: "STRIPE_API_KEY" }]}
          onPathChange={fn()}
          onSearchChange={fn()}
          onSelect={fn()}
          canCreate
          onCreate={() => setView("form")}
        />
      ) : (
        <SecretCreateForm path="/payments" onSubmit={fn()} onCancel={() => setView("picker")} />
      )}
    </SecretControl>
  );
}

const meta: Meta<typeof SecretControl> = {
  title: "Secrets/SecretControl",
  component: SecretControl,
  args: {
    reference: <SecretReference path="/payments/db" name="DATABASE_PASSWORD" />,
    open: false,
    onOpenChange: fn(),
    onRemove: fn(),
  },
  render: (args) => <OpenableControl {...args} />,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A chosen secret that the user can change or remove. */
export const Default: IStory = {};

/** No secret is chosen yet. */
export const Empty: IStory = { args: { reference: undefined } };

/** The popover with the picker. */
export const Open: IStory = { args: { open: true } };

/** In a `Field`, whose label names the button; a required secret cannot be removed. */
export const InField: IStory = {
  render: (args) => (
    <Field label="Password of the database" description="The gateway signs in with it." required>
      <OpenableControl {...args} />
    </Field>
  ),
};

/** The secret cannot be changed. */
export const Disabled: IStory = { args: { disabled: true } };

/** The control in German. */
export const InGerman: IStory = { globals: { language: "de" } };
