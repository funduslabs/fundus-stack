import type { ICustomerModuleForm } from "./ICustomerModuleForm.ts";

/** Props of `ModuleRiskDialog`. */
export interface IModuleRiskDialogProps {
  /** The form whose sending waits for the confirmation. */
  readonly form: Pick<ICustomerModuleForm, "isConfirmingRisk" | "isPending" | "confirmRisk" | "cancelRisk">;
}
