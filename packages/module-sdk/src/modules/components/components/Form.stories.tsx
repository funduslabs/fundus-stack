import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ChangeEvent, type FormEvent, type JSX, useState } from "react";
import { Button } from "./Button.tsx";
import { Field } from "./Field.tsx";
import { Form } from "./Form.tsx";
import { FormProblem } from "./FormProblem.tsx";
import { Input } from "./Input.tsx";

/** A name and an address, both required, and a choice that has no field. */
function ServerForm(): JSX.Element {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [hasTeam, setHasTeam] = useState(false);
  const isInvalid = address !== "" && !address.startsWith("https://");
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    setName(event.target.value);
  }
  function handleAddressChange(event: ChangeEvent<HTMLInputElement>): void {
    setAddress(event.target.value);
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
  }
  return (
    <Form onSubmit={handleSubmit} className="flex w-80 flex-col items-start gap-4">
      <Field label="Name" required isMissing={name.trim() === ""}>
        <Input value={name} onChange={handleNameChange} />
      </Field>
      <Field
        label="Address"
        required
        isMissing={address === ""}
        problem={isInvalid && "Enter an address that starts with https://."}
      >
        <Input value={address} onChange={handleAddressChange} />
      </Field>
      <Button type="button" onClick={() => setHasTeam(!hasTeam)}>
        {hasTeam ? "Remove the Team" : "Choose a Team"}
      </Button>
      <FormProblem problem={!hasTeam && "Choose a team."} />
      <Button type="submit" variant="primary">
        Save
      </Button>
    </Form>
  );
}

const meta: Meta<typeof ServerForm> = { title: "Forms/Form", component: ServerForm };

export default meta;
type IStory = StoryObj<typeof meta>;

/** Type something wrong and leave the field, or save at once. */
export const Default: IStory = {};
