import type { Meta, StoryObj } from "@storybook/react-vite";
import { DialogBody } from "../../components/components/Dialog.tsx";
import { SignInQuestion } from "../components/SignInQuestion.tsx";
import { QuestionQueueProvider } from "./QuestionQueueProvider.tsx";

const meta: Meta<typeof QuestionQueueProvider> = {
  title: "Questions/QuestionQueueProvider",
  component: QuestionQueueProvider,
  args: {
    children: (
      <>
        <SignInQuestion title="The first question">
          <DialogBody className="pb-6">Close it to see the next one.</DialogBody>
        </SignInQuestion>
        <SignInQuestion title="The second question">
          <DialogBody className="pb-6">It waited for its turn.</DialogBody>
        </SignInQuestion>
      </>
    ),
  },
};

export default meta;
type Story = StoryObj<typeof QuestionQueueProvider>;

/** Two questions at once: the second one waits. */
export const Default: Story = {};
