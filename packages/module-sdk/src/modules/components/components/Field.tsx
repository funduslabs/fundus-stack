import { type JSX, useId } from "react";
import { useFieldCheck } from "../hooks/useFieldCheck.ts";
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

/** The help text of a `Field`. */
function FieldDescription({ field, context }: IFieldPartsProps): JSX.Element | null {
  if (!field.description) return null;
  return (
    <p id={context.descriptionId} className="text-sm text-fg-muted">
      {field.description}
    </p>
  );
}

/** What stands above the control of a vertical `Field`: the label and, if it comes first, the help text. */
function FieldHeading({ field, context }: IFieldPartsProps): JSX.Element {
  if (!field.isDescriptionFirst) return <FieldLabel field={field} context={context} />;
  return (
    <div className="flex flex-col gap-0.5">
      <FieldLabel field={field} context={context} />
      <FieldDescription field={field} context={context} />
    </div>
  );
}

/** The help text, unless it stands above the control, and the error of a `Field`. */
function FieldMessages({ field, context }: IFieldPartsProps): JSX.Element {
  const isDescriptionAbove = field.isDescriptionFirst === true && field.orientation !== "horizontal";
  return (
    <>
      {!isDescriptionAbove && <FieldDescription field={field} context={context} />}
      {field.error && (
        <p id={context.errorId} className="text-sm font-medium text-danger-fg">
          {field.error}
        </p>
      )}
    </>
  );
}

/**
 * Label, help text and error for one form control, wired up for screen readers. It checks when the user
 * leaves it: give it what is wrong with the entry as `problem`, and it shows that at the right time.
 *
 * @param props See {@link IFieldProps}.
 * @returns The label, the control, the help text and the error.
 */
export function Field(props: IFieldProps): JSX.Element {
  const { message, handleBlur, handleChange } = useFieldCheck(props);
  const field = { ...props, error: message };
  const context = useFieldContextValue(field);
  const parts = { field, context };
  return (
    <FieldContext.Provider value={context}>
      <div
        data-slot="field"
        data-disabled={context.isDisabled || undefined}
        data-invalid={context.isInvalid || undefined}
        className={fieldClasses(props)}
        {...fieldElementProps(props)}
        onBlur={handleBlur}
        onChange={handleChange}
      >
        {props.orientation === "horizontal" ? (
          <>
            {/* As high as the first line of the label, so that a control of any height is centred on it. */}
            <div className="flex h-5 shrink-0 items-center">{props.children}</div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <FieldWithInfo info={props.info}>
                <FieldLabel {...parts} />
              </FieldWithInfo>
              <FieldMessages {...parts} />
            </div>
          </>
        ) : (
          <>
            <FieldHeading {...parts} />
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
