import { Label as LabelPrimitive } from "radix-ui";
import {
  type AriaAttributes,
  type ComponentProps,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useId,
} from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { cn } from "../services/cn.ts";

export interface LabelProps extends ComponentProps<typeof LabelPrimitive.Root> {
  /** Adds a visual required marker. Mark the control itself as `required` too. */
  required?: boolean;
}

export function Label({ required = false, className, children, ...props }: LabelProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-0.5 text-base font-medium text-fg select-none",
        "peer-disabled:text-fg-muted group-data-[disabled=true]/field:text-fg-muted",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="text-danger-fg">
          {t("field.required")}
        </span>
      )}
    </LabelPrimitive.Root>
  );
}

interface FieldContextValue {
  controlId: string;
  labelId: string;
  descriptionId: string | undefined;
  errorId: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export interface FieldControlProps {
  id?: string | undefined;
  "aria-describedby"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  required?: boolean | undefined;
  disabled?: boolean | undefined;
}

/**
 * Lets a form control pick up id, description, error and state from the
 * surrounding `Field`. Explicit props always win.
 */
export function useFieldControl(props: FieldControlProps): FieldControlProps & { labelId?: string } {
  const field = useContext(FieldContext);
  if (!field) return props;
  const describedBy =
    [props["aria-describedby"], field.descriptionId, field.errorId].filter(Boolean).join(" ") || undefined;
  return {
    id: props.id ?? field.controlId,
    labelId: field.labelId,
    "aria-describedby": describedBy,
    "aria-labelledby": props["aria-labelledby"],
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
    required: props.required ?? (field.required || undefined),
    disabled: props.disabled ?? (field.disabled || undefined),
  };
}

export interface FieldProps extends Omit<ComponentProps<"div">, "children"> {
  label: ReactNode;
  /** Help text below the control. */
  description?: ReactNode;
  /** Validation message. Marks the control as invalid. */
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Hide the label visually; it stays available to screen readers. */
  hideLabel?: boolean;
  /**
   * `vertical`: label above the control (inputs, selects).
   * `horizontal`: control and label side by side (checkboxes, switches).
   */
  orientation?: "vertical" | "horizontal";
  /** For `horizontal`: put the control before (`start`) or after (`end`) the label. */
  controlPlacement?: "start" | "end";
  /** Id of the control. Generated when omitted. */
  controlId?: string;
  children: ReactNode;
}

/** Label, help text and error for one form control, wired up for screen readers. */
export function Field({
  label,
  description,
  error,
  required = false,
  disabled = false,
  hideLabel = false,
  orientation = "vertical",
  controlPlacement = "start",
  controlId,
  className,
  children,
  ...props
}: FieldProps): JSX.Element {
  const baseId = useId();
  const context: FieldContextValue = {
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
        hideLabel && "sr-only",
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

export interface FieldsetProps extends Omit<ComponentProps<"fieldset">, "children"> {
  legend: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}

/** Groups related controls (e.g. a radio group or a set of checkboxes) under a legend. */
export function Fieldset({
  legend,
  description,
  error,
  className,
  children,
  ...props
}: FieldsetProps): JSX.Element {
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
