import type { JSX } from "react";
import { Avatar } from "../../components/components/Avatar.tsx";
import { Button } from "../../components/components/Button.tsx";
import { toast } from "../../components/services/toast.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IApprovalRowProps } from "../interfaces/IApprovalRowProps.ts";

/**
 * A request that waits for approval in the example console, with buttons to approve or deny it.
 *
 * @param props See {@link IApprovalRowProps}.
 * @returns The row.
 */
export function ApprovalRow({ approval }: IApprovalRowProps): JSX.Element {
  const t = useConsoleText();
  function handleApprove(): void {
    toast(t("console.overviewPage.approvedFor", { who: approval.who }), { variant: "success" });
  }
  function handleDeny(): void {
    toast(t("console.overviewPage.deniedFor", { who: approval.who }));
  }
  return (
    <div className="flex flex-col gap-2 py-3 first:pt-1 last:pb-0">
      <div className="flex items-start gap-2.5">
        <Avatar name={approval.who} size="md" className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="text-base">
            <span className="font-medium">{approval.who}</span>{" "}
            <span className="text-fg-muted">{t("console.overviewPage.requests")}</span> {approval.what}
          </p>
          <p className="text-sm text-fg-muted">
            {t("console.overviewPage.approvalReason", { why: approval.why, age: approval.age })}
          </p>
        </div>
      </div>
      <div className="flex gap-2 pl-8.5">
        <Button size="sm" variant="primary" onClick={handleApprove}>
          {t("console.overviewPage.approve")}
        </Button>
        <Button size="sm" onClick={handleDeny}>
          {t("console.overviewPage.deny")}
        </Button>
      </div>
    </div>
  );
}
