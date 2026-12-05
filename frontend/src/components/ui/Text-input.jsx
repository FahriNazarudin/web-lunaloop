import { useId } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function TextInput({
  id: inputId,
  label,
  mandatory = false,
  required,
  helperText,
  error,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}) {
  const generatedId = useId();
  const id = inputId ?? generatedId;
  const messageId = error || helperText ? `${id}-message` : undefined;
  const descriptionIds = [describedBy, messageId].filter(Boolean).join(" ");

  return (
    <Field>
      {label && (
        <FieldLabel htmlFor={id}>
          {label}
          {mandatory && (
            <span className="ms-1 text-destructive" aria-hidden="true">
              *
            </span>
          )}
        </FieldLabel>
      )}
      <Input
        id={id}
        className={cn("min-h-11 bg-paper md:text-base", className)}
        required={mandatory || required}
        aria-invalid={error ? true : invalid}
        aria-describedby={descriptionIds || undefined}
        {...props}
      />
      {error && <FieldError id={messageId} error={{ message: error }} />}
      {!error && helperText && (
        <FieldDescription id={messageId}>{helperText}</FieldDescription>
      )}
    </Field>
  );
}
