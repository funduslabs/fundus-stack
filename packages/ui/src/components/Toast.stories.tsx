import type { Meta, StoryObj } from "@storybook/react-vite";
import { toast } from "../services/toast.ts";
import { Button } from "./Button.tsx";
import { Toaster } from "./Toast.tsx";
import { dismissToast } from "../services/dismissToast.ts";
import { toastPromise } from "../services/toastPromise.ts";

const meta: Meta<typeof Toaster> = {
  title: "Overlays/Toast",
  component: Toaster,
  parameters: {
    docs: {
      description: {
        component:
          "Render `<Toaster />` once at the root, then call `toast()` anywhere. Toasts confirm what just happened; never use them for information the user must act on.",
      },
    },
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

function handleDefaultClick(): void {
  toast("Policy saved as draft");
}

function handleSuccessClick(): void {
  toast("Policy published", { description: "It applies to new requests now.", variant: "success" });
}

function handleErrorClick(): void {
  toast("Could not reach server", { description: "github-production timed out.", variant: "error" });
}

function handleWarningClick(): void {
  toast("Token expires in 3 days", { variant: "warning" });
}

function handleInfoClick(): void {
  toast("A new gateway version is available", { variant: "info" });
}

function handleUndoClick(): void {
  toast("Server enabled", { variant: "success" });
}

function handleWithActionClick(): void {
  toast("Server disabled", { action: { label: "Undo", onClick: handleUndoClick } });
}

function handleFailingPromiseClick(): void {
  toastPromise(Promise.reject(new Error("offline")), {
    loading: "Syncing members…",
    success: "214 members synced",
    error: "Sync failed",
  }).catch(handleSyncFailure);
}

/** The toast shows the failure; nothing else to do. */
function handleSyncFailure(): void {}

function handlePromiseClick(): void {
  void toastPromise(new Promise((resolve) => setTimeout(resolve, 1500)), {
    loading: "Syncing members…",
    success: "214 members synced",
    error: "Sync failed",
  });
}

export const Variants: IStory = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={handleDefaultClick}>Default</Button>
      <Button onClick={handleSuccessClick}>Success</Button>
      <Button onClick={handleErrorClick}>Error</Button>
      <Button onClick={handleWarningClick}>Warning</Button>
      <Button onClick={handleInfoClick}>Info</Button>
      <Button onClick={handleWithActionClick}>With action</Button>
      <Button onClick={handleFailingPromiseClick}>Failing promise</Button>
      <Button onClick={handlePromiseClick}>Promise</Button>
    </div>
  ),
};

function handleSaveClick(): void {
  toast("Saving", { id: "save" });
}

function handleFailClick(): void {
  toast("Could not save", { id: "save", variant: "error" });
}

function handleDismissClick(): void {
  dismissToast("save");
}

/** A toast with an `id` is replaced by the next one with that `id`, and dismissed by it. */
export const ReplacedById: IStory = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={handleSaveClick}>Save</Button>
      <Button onClick={handleFailClick}>Fail</Button>
      <Button onClick={handleDismissClick}>Dismiss</Button>
    </div>
  ),
};
