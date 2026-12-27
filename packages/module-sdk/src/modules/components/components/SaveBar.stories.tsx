import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ChangeEvent, type JSX, useState } from "react";
import { AppShell, AppShellBody } from "./AppShell.tsx";
import { Field } from "./Field.tsx";
import { Input } from "./Input.tsx";
import { Page, PageHeader } from "./Page.tsx";
import { SaveBar } from "./SaveBar.tsx";

const meta: Meta<typeof SaveBar> = {
  title: "Layouts/SaveBar",
  component: SaveBar,
  parameters: { layout: "fullscreen" },
  args: { isOpen: true, onDiscard: () => undefined, onSave: () => undefined },
};

export default meta;
type IStory = StoryObj<typeof meta>;

function SettingsPage(): JSX.Element {
  const [saved, setSaved] = useState("Acme Corp");
  const [name, setName] = useState(saved);
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setName(event.target.value);
  }
  function handleSave(): void {
    setSaved(name);
  }
  function handleDiscard(): void {
    setName(saved);
  }
  return (
    <AppShell>
      <AppShellBody>
        <Page>
          <PageHeader title="Settings" description="Change the name to see the bar." />
          <Field label="Name" className="max-w-md">
            <Input value={name} onChange={handleChange} />
          </Field>
        </Page>
      </AppShellBody>
      <SaveBar
        isOpen={name !== saved}
        isSaveDisabled={name.trim() === ""}
        onSave={handleSave}
        onDiscard={handleDiscard}
      />
    </AppShell>
  );
}

/** Slides in with the first change, and out once it is saved or discarded. */
export const OnAPage: IStory = { render: () => <SettingsPage /> };

export const Open: IStory = {};

export const Saving: IStory = { args: { isSaving: true } };

/** Something has to be corrected before the changes can be saved. */
export const CannotSave: IStory = { args: { isSaveDisabled: true } };
