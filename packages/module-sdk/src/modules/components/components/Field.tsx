import { type JSX, useId } from "react";
import { useFieldContextValue } from "../hooks/useFieldContextValue.ts";
import type { IFieldPartsProps } from "../interfaces/IFieldPartsProps.ts";
import type { IFieldProps } from "../interfaces/IFieldProps.ts";
import type { IFieldsetProps } from "../interfaces/IFieldsetProps.ts";
import type { IFieldWithInfoProps } from "../interfaces/IFieldWithInfoProps.ts";
import { FieldContext } from "../providers/FieldContext.ts";
import { cn } from "../services/cn.ts";
import { fieldClasses } from "../services/fieldClasses.ts";
import { fieldElementProps } from "../services/fieldElementProps.ts";
import { Label } from "./Label.tsx";

/** The label of a `Field`. */
function FieldLabel({ field, context }: IFieldPartsProps): JSX.Element {
  return (
    <Label
      id={context.labelId}
      htmlFor={context.controlId}
      required={context.isRequired}
      className={cn(
        field.isLabelHidden && "sr-only",
        field.orientation === "horizontal" &&
          "cursor-pointer font-normal group-data-[disabled=true]/field:cursor-default",
      )}
    >
      {field.label}
    </Label>
  );
}

/** Something of a `Field` with the "i" beside it, if the field has an `info`. */
function FieldWithInfo({ info, className, children }: IFieldWithInfoProps): JSX.Element {
  if (!info) return <>{children}</>;
  return (
    <div className="flex items-center gap-1.5">
      <div className={className}>{children}</div>
      {info}
    </div>
  );
}

/** The help text and the error of a `Field`. */
function FieldMessages({ field, context }: IFieldPartsProps): JSX.Element {
  return (
    <>
      {field.description && (
        <p id={context.descriptionId} className="text-sm text-fg-muted">
          {field.description}
        </p>
      )}
      {field.error && (
        <p id={context.errorId} className="text-sm font-medium text-danger-fg">
          {field.error}
        </p>
      )}
    </>
  );
}

/**
 * Label, help text and error for one form control, wired up for screen readers.
 *
 * @param props See {@link IFieldProps}.
 * @returns The label, the control, the help text and the error.
 */
export function Field(props: IFieldProps): JSX.Element {
  const context = useFieldContextValue(props);
  const parts = { field: props, context };
  return (
    <FieldContext.Provider value={context}>
      <div
        data-slot="field"
        data-disabled={context.isDisabled || undefined}
        data-invalid={context.isInvalid || undefined}
        className={fieldClasses(props)}
        {...fieldElementProps(props)}
      >
        {props.orientation === "horizontal" ? (
          <>
            <div className="flex min-h-5 items-center">{props.children}</div>
            <div className="flex min-w-0 flex-col gap-0.5 pt-px">
              <FieldWithInfo info={props.info}>
                <FieldLabel {...parts} />
              </FieldWithInfo>
              <FieldMessages {...parts} />
            </div>
          </>
        ) : (
          <>
            <FieldLabel {...parts} />
            <FieldWithInfo info={props.info} className="min-w-0 flex-1">
              {props.children}
            </FieldWithInfo>
            <FieldMessages {...parts} />
          </>
        )}
      </div>
    </FieldContext.Provider>
  );
}

/**
 * Groups related controls (e.g. a radio group or a set of checkboxes) under a legend.
 *
 * @param props See {@link IFieldsetProps}.
 * @returns The fieldset, with its legend, help text and error.
 */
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
