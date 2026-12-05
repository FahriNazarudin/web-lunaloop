import { useEffect } from "react";
import { useForm } from "react-hook-form";

export function Form({
  onSubmit,
  children,
  useFormProps,
  resetValues,
  ...props
}) {
  const methods = useForm(useFormProps);
  const { handleSubmit, reset } = methods;

  useEffect(() => {
    if (resetValues) reset(resetValues);
  }, [reset, resetValues]);

  return (
    <form noValidate {...props} onSubmit={handleSubmit(onSubmit)}>
      {children(methods)}
    </form>
  );
}
