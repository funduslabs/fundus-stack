import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { DialogBody, DialogFooter } from "../../components/components/Dialog.tsx";
import { SignInQuestion } from "./SignInQuestion.tsx";

/** The answers: two equal buttons. */
function Answers(): JSX.Element {
  return (
    <DialogFooter>
      <Button>No, Thanks</Button>
      <Button>Yes, Please</Button>
    </DialogFooter>
  );
}

const meta: Meta<typeof SignInQuestion> = {
  title: "Questions/SignInQuestion",
  component: SignInQuestion,
  args: {
    title: "May we send you news?",
    children: (
      <>
        <DialogBody>At most one mail a month. You can change this at any time in your profile.</DialogBody>
        <Answers />
      </>
    ),
  },
};

export default meta;
type Story = StoryObj<typeof SignInQuestion>;

export const Default: Story = {};

/** A long text scrolls, and the answers stay in view. */
export const LongText: Story = {
  args: {
    children: (
      <>
        <DialogBody className="flex flex-col gap-3" tabIndex={0}>
          {Array.from({ length: 12 }, (_, index) => (
            <p key={index}>
              We write about new functions, tell you when something changes and invite you to try things
              early.
            </p>
          ))}
        </DialogBody>
        <Answers />
      </>
    ),
  },
};
