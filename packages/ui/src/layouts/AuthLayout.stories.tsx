import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../components/Button.tsx";
import { Field } from "../components/Field.tsx";
import { Input } from "../components/Input.tsx";
import { Link } from "../components/Link.tsx";
import { AuthLayout } from "./AuthLayout.tsx";

const meta = {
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
} satisfies Meta<typeof AuthLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
