import {
  Alert,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Fieldset,
  RadioGroup,
  RadioGroupItem,
} from "@funduslabs/ui";
import { useState } from "react";
import { useHost } from "../host/HostContext.tsx";
import type { HostI18n } from "../i18n/createHostI18n.ts";
import type { ProductPlan } from "./interfaces.ts";
import { useReturnFocus } from "./useReturnFocus.ts";

/** A plan chosen in the dialog, with the idempotency key of this dialog. */
export interface PlanChoice {
  readonly plan: string;
  readonly idempotencyKey: string;
}

/**
 * Choosing a plan to acquire a product or to change the plan of its
 * license: the plans of the installation's configuration with their trial
 * and seat limit. One idempotency key per opened dialog. When submitting
 * fails, the dialog stays open with the plan fixed, so trying again sends
 * the same request with the same key and never acquires twice.
 */
export function PlanDialog({
  plans,
  initialPlan,
  title,
  description,
  submitLabel,
  onSubmit,
  onClose,
}: {
  plans: readonly ProductPlan[];
  initialPlan: string;
  title: string;
  description: string;
  submitLabel: string;
  /** The change; resolves `true` when it is done and the dialog may close. */
  onSubmit: (choice: PlanChoice) => Promise<boolean>;
  onClose: () => void;
}) {
  const { i18n } = useHost();
  const focus = useReturnFocus();
  const [plan, setPlan] = useState(initialPlan);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const submit = () => {
    if (running || plan === "") return;
    setRunning(true);
    void onSubmit({ plan, idempotencyKey }).then(
      (done) => {
        setRunning(false);
        if (done) onClose();
        else setFailed(true);
      },
      () => {
        setRunning(false);
        setFailed(true);
      },
    );
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !running) onClose();
      }}
    >
      <DialogContent closeLabel={i18n.t("admin.close")} {...focus}>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <Fieldset legend={i18n.t("licenses.plan")}>
              <RadioGroup value={plan} onValueChange={setPlan} disabled={running || failed}>
                {plans.map((option) => (
                  <RadioGroupItem
                    key={option.id}
                    value={option.id}
                    label={option.name}
                    description={planSummaryOf(option, i18n)}
                  />
                ))}
              </RadioGroup>
            </Fieldset>
            {failed && <Alert tone="warning">{i18n.t("licenses.submitFailed")}</Alert>}
          </DialogBody>
          <DialogFooter>
            <Button type="button" disabled={running} onClick={onClose}>
              {i18n.t("admin.back")}
            </Button>
            <Button type="submit" variant="primary" loading={running} disabled={plan === ""}>
              {failed ? i18n.t("admin.retry") : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** "14-day trial for a first acquisition · Up to 5 seats", or without trial and seat limit. */
function planSummaryOf(plan: ProductPlan, i18n: HostI18n): string {
  const trial =
    typeof plan.trialDays === "number"
      ? i18n.t("licenses.trialDays", { count: plan.trialDays })
      : i18n.t("licenses.noTrial");
  const seats = plan.limits?.seats;
  const seatLimit =
    typeof seats === "number"
      ? i18n.t("licenses.seatLimit", { count: seats })
      : i18n.t("licenses.noSeatLimit");
  return `${trial} · ${seatLimit}`;
}
