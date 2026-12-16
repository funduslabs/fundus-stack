import type { Meta, StoryObj } from "@storybook/react-vite";
import { toast } from "../services/toast.ts";
import { Button } from "./Button.tsx";
import { Toaster } from "./Toast.tsx";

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

export const Variants: IStory = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast("Policy saved as draft")}>Default</Button>
      <Button
        onClick={() => toast.success("Policy published", { description: "It applies to new requests now." })}
      >
        Success
      </Button>
      <Button
        onClick={() => toast.error("Could not reach server", { description: "github-production timed out." })}
      >
        Error
      </Button>
      <Button onClick={() => toast.warning("Token expires in 3 days")}>Warning</Button>
      <Button onClick={() => toast.info("A new gateway version is available")}>Info</Button>
      <Button
        onClick={() =>
          toast("Server disabled", {
            action: { label: "Undo", onClick: () => toast.success("Server enabled") },
          })
        }
      >
        With action
      </Button>
      <Button
        onClick={() => {
          void toast
            .promise(Promise.reject(new Error("offline")), {
              loading: "Syncing members…",
              success: "214 members synced",
              error: "Sync failed",
            })
            .catch(() => {});
        }}
      >
        Failing promise
      </Button>
      <Button
        onClick={() => {
          void toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
            loading: "Syncing members…",
            success: "214 members synced",
            error: "Sync failed",
          });
        }}
      >
        Promise
      </Button>
    </div>
  ),
};

/** A toast with an `id` is replaced by the next one with that `id`, and dismissed by it. */
export const ReplacedById: IStory = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast("Saving", { id: "save" })}>Save</Button>
      <Button onClick={() => toast.error("Could not save", { id: "save" })}>Fail</Button>
      <Button onClick={() => toast.dismiss("save")}>Dismiss</Button>
    </div>
  ),
};
