import type { IFieldProps } from "../interfaces/IFieldProps.ts";
import { cn } from "./cn.ts";

/**
 * The classes of a `Field` for its layout.
 *
 * @param props The props of the field.
 * @returns The classes of its element.
 */
export function fieldClasses({
  orientation = "vertical",
  controlPlacement = "start",
  className,
}: IFieldProps): string {
  return cn(
    "group/field flex",
    orientation === "vertical" ? "flex-col gap-2" : "items-start gap-3",
    orientation === "horizontal" && controlPlacement === "end" && "flex-row-reverse justify-between",
    className,
  );
}
