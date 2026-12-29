/** `TName` if it is a name written in the code, else `never`: a text that is known only at runtime is refused. */
export type ILiteral<TName extends string> = string extends TName ? never : TName;
