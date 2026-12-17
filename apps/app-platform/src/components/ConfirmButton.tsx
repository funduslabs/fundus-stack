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
  Button,
  type IButtonProps,
} from "@fundusstack/ui";
import type { ReactNode } from "react";
import { useHost } from "../providers/HostProvider.tsx";

/** Props of `ConfirmButton`. */
interface ConfirmButtonProps {
  /** The button that opens the confirmation. */
  readonly children: ReactNode;
  readonly title: string;
  readonly description: string;
  /** The label of the confirming action. */
  readonly confirm: string;
  readonly onConfirm: () => void;
  readonly variant?: IButtonProps["variant"];
  readonly size?: IButtonProps["size"];
  readonly disabled?: boolean;
  /** `danger` for actions that cannot be undone. */
  readonly tone?: "primary" | "danger";
  /** Accessible name of the button when its text alone is ambiguous (one per row). */
  readonly "aria-label"?: string;
}

/** A button that asks before it acts (`AlertDialog` of `@fundusstack/ui`). */
export function ConfirmButton({
  children,
  title,
  description,
  confirm,
  onConfirm,
  variant = "secondary",
  size,
  disabled = false,
  tone = "primary",
  "aria-label": label,
}: ConfirmButtonProps) {
  const { i18n } = useHost();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={variant} {...(size ? { size } : {})} disabled={disabled} aria-label={label}>
          {children}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{i18n.t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant={tone} onClick={onConfirm}>
            {confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
