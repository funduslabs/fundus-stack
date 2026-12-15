import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JSX } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./AlertDialog.tsx";
import { Button } from "./Button.tsx";

const meta: Meta<typeof AlertDialog> = {
  title: "Overlays/AlertDialog",
  component: AlertDialog,
};

export default meta;
type IStory = StoryObj<typeof meta>;

interface IRevokeDialogProps {
  /** Whether the dialog is open on the first render. */
  readonly isDefaultOpen?: boolean;
}

function RevokeDialog({ isDefaultOpen = false }: IRevokeDialogProps): JSX.Element {
  return (
    <AlertDialog defaultOpen={isDefaultOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="danger">Revoke all tokens</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke all tokens?</AlertDialogTitle>
          <AlertDialogDescription>
            42 agents lose access immediately and must be re-authorised. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="danger">Revoke tokens</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const Default: IStory = { render: () => <RevokeDialog /> };

export const Open: IStory = { tags: ["!autodocs"], render: () => <RevokeDialog isDefaultOpen /> };
