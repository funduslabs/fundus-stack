import { type JSX, useId } from "react";
import type { IFieldContextValue } from "../interfaces/IFieldContextValue.ts";
import type { IFieldProps } from "../interfaces/IFieldProps.ts";
import type { IFieldsetProps } from "../interfaces/IFieldsetProps.ts";
import { FieldContext } from "../providers/FieldContext.ts";
import { cn } from "../services/cn.ts";
import { Label } from "./Label.tsx";

/** Label, help text and error for one form control, wired up for screen readers. */
export function Field({
  label,
  description,
  error,
  required = false,
  disabled = false,
  isLabelHidden = false,
  orientation = "vertical",
  controlPlacement = "start",
  controlId,
  className,
  children,
  ...props
}: IFieldProps): JSX.Element {
  const baseId = useId();
  const context: IFieldContextValue = {
    controlId: controlId ?? `${baseId}-control`,
    labelId: `${baseId}-label`,
    descriptionId: description ? `${baseId}-description` : undefined,
    errorId: error ? `${baseId}-error` : undefined,
    invalid: Boolean(error),
    required,
    disabled,
  };

  const labelElement = (
    <Label
      id={context.labelId}
      htmlFor={context.controlId}
      required={required}
      className={cn(
        isLabelHidden && "sr-only",
        orientation === "horizontal" &&
          "cursor-pointer font-normal group-data-[disabled=true]/field:cursor-default",
      )}
    >
      {label}
    </Label>
  );
  const messages = (
    <>
      {description && (
        <p id={context.descriptionId} className="text-sm text-fg-muted">
          {description}
        </p>
      )}
      {error && (
        <p id={context.errorId} className="text-sm font-medium text-danger-fg">
          {error}
        </p>
      )}
    </>
  );

  return (
    <FieldContext.Provider value={context}>
      <div
        data-slot="field"
        data-disabled={disabled || undefined}
        data-invalid={Boolean(error) || undefined}
        className={cn(
          "group/field flex",
          orientation === "vertical" ? "flex-col gap-2" : "items-start gap-3",
          orientation === "horizontal" && controlPlacement === "end" && "flex-row-reverse justify-between",
          className,
        )}
        {...props}
      >
        {orientation === "vertical" ? (
          <>
            {labelElement}
            {children}
            {messages}
          </>
        ) : (
          <>
            <div className="flex min-h-5 items-center">{children}</div>
            <div className="flex min-w-0 flex-col gap-0.5 pt-px">
              {labelElement}
              {messages}
            </div>
          </>
        )}
      </div>
    </FieldContext.Provider>
  );
}

/** Groups related controls (e.g. a radio group or a set of checkboxes) under a legend. */
export function Fieldset({
  legend,
  description,
  error,
  className,
  children,
  ...props
}: IFieldsetProps): JSX.Element {
  const baseId = useId();
  const describedBy =
    [description && `${baseId}-description`, error && `${baseId}-error`].filter(Boolean).join(" ") ||
    undefined;
  return (
    <fieldset
      data-slot="fieldset"
      aria-describedby={describedBy}
      className={cn("flex min-w-0 flex-col gap-4 disabled:opacity-50", className)}
      {...props}
    >
      <div className="flex flex-col gap-0.5">
        <legend className="text-base font-medium text-fg">{legend}</legend>
        {description && (
          <p id={`${baseId}-description`} className="text-sm text-fg-muted">
            {description}
          </p>
        )}
      </div>
      {children}
      {error && (
        <p id={`${baseId}-error`} className="text-sm font-medium text-danger-fg">
          {error}
        </p>
      )}
    </fieldset>
  );
}
