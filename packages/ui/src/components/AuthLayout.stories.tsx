import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthLayout } from "./AuthLayout.tsx";
import { Button } from "./Button.tsx";
import { Field } from "./Field.tsx";
import { Input } from "./Input.tsx";
import { Link } from "./Link.tsx";

const meta: Meta<typeof AuthLayout> = {
  title: "Layouts/AuthLayout",
  component: AuthLayout,
  parameters: { layout: "fullscreen" },
  args: {
    title: "Reset your password",
    description: "We send a link to your work email.",
    footer: (
      <Link variant="muted" href="#signin">
        Back to sign in
      </Link>
    ),
    children: (
      <form className="flex flex-col gap-3">
        <Field label="Email">
          <Input type="email" size="lg" autoComplete="email" />
        </Field>
        <Button type="submit" variant="primary" size="lg" className="w-full">
          Send reset link
        </Button>
      </form>
    ),
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};
