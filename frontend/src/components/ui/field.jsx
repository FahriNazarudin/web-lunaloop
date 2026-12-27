import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { cn } from "../../lib/utils";

export const inputStates =
  "aria-[invalid=true]:!border-error-text aria-[invalid=true]:![box-shadow:none] group-[]/fields:focus:border-control-text group-[]/fields:focus:outline group-[]/fields:focus:outline-2 group-[]/fields:focus:outline-outline group-[]/fields:focus:outline-offset-2 group-[]/fields:focus:[box-shadow:none]";
export const searchFocus =
  "focus:border-outline focus:!outline focus:!outline-1 focus:!outline-offset-0 focus:!outline-[var(--primary-text)] focus:![box-shadow:none]";

export function FieldGroup({ className, ...props }) {
  return (
    <div
      data-slot="field-group"
      className={cn("grid min-w-0 gap-4", className)}
      {...props}
    />
  );
}

export function Field({ className, ...props }) {
  return (
    <div
      role="group"
      data-slot="field"
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
      {...props}
    />
  );
}

export function FieldLabel({ className, ...props }) {
  return (
    <label
      data-slot="field-label"
      className={cn("w-fit text-sm font-medium leading-snug", className)}
      {...props}
    />
  );
}

export function FieldDescription({ className, ...props }) {
  return (
    <p
      data-slot="field-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export function FieldError({ error, ...props }) {
  const { t } = useTranslation();
  if (!error?.message) return null;

  return (
    <p
      role="alert"
      data-slot="field-error"
      className="text-sm text-destructive"
      {...props}
    >
      {translateMessage(t, error.message)}
    </p>
  );
}
