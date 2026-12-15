import { type AriaAttributes } from "react";

export interface IFieldControlProps {
  readonly id?: string | undefined;
  readonly "aria-describedby"?: string | undefined;
  readonly "aria-labelledby"?: string | undefined;
  readonly "aria-invalid"?: AriaAttributes["aria-invalid"];
  readonly required?: boolean | undefined;
  readonly disabled?: boolean | undefined;
}
