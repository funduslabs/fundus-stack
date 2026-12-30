import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.tsx";
import { Form } from "./Form.tsx";
import { FormProblem } from "./FormProblem.tsx";

const meta: Meta<typeof FormProblem> = {
  title: "Forms/FormProblem",
  component: FormProblem,
  decorators: [
    (Story) => (
      <Form
        className="flex w-80 flex-col items-start gap-3"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        {Story()}
        <Button type="submit">Save</Button>
      </Form>
    ),
  ],
  args: { problem: "Choose a team." },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Shows once the form is submitted. */
export const Default: IStory = {};
