import { type AriaAttributes } from "react";

export interface IFieldControlProps {
  id?: string | undefined;
  "aria-describedby"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  required?: boolean | undefined;
  disabled?: boolean | undefined;
}
