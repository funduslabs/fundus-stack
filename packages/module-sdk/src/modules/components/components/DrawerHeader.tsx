import { ArrowLeft } from "lucide-react";
import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDrawerProps } from "../interfaces/IDrawerProps.ts";
import { cn } from "../services/cn.ts";
import { IconButton } from "./IconButton.tsx";
import { SheetDescription, SheetHeader, SheetTitle } from "./Sheet.tsx";

/**
 * The top of a `Drawer`: its title and description, after the arrow back if there is a way back.
 *
 * @param props The title, the description and the way back.
 * @returns The header.
 */
export function DrawerHeader({
  title,
  description,
  onBack,
  backLabel,
}: Pick<IDrawerProps, "title" | "description" | "onBack" | "backLabel">): JSX.Element {
  const t = useUiTranslation();
  return (
    <SheetHeader className={cn("flex-row items-start gap-2", onBack && "pl-4")}>
      {onBack && (
        <IconButton
          label={backLabel ?? t("drawer.back")}
          icon={<ArrowLeft />}
          size="sm"
          className="-my-1 shrink-0"
          onClick={onBack}
        />
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <SheetTitle>{title}</SheetTitle>
        {description !== undefined && <SheetDescription>{description}</SheetDescription>}
      </div>
    </SheetHeader>
  );
}
