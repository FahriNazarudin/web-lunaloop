import { useTranslation } from "react-i18next";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Input } from "@/components/ui/input";

export default function PasswordInput({
  name = "password",
  isLogin,
  label,
  error,
  hint,
  ...props
}) {
  const { t } = useTranslation();
  const id = useId();
  const messageId = error || hint ? `${id}-message` : undefined;
  const [visible, setVisible] = useState(false);
  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {label}
        <span className="ms-1 text-destructive" aria-hidden="true">
          *
        </span>
      </FieldLabel>
      <div className="relative">
        <Input
          id={id}
          className="min-h-11 rounded-2xl bg-paper pe-12 md:text-base"
          type={visible ? "text" : "password"}
          name={name}
          required
          minLength={isLogin ? undefined : 8}
          maxLength={72}
          autoComplete={isLogin ? "current-password" : "new-password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={messageId}
          {...props}
        />
        <button
          className="absolute inset-y-0 right-px grid w-11 place-items-center rounded-lg text-control-muted hover:text-control-text focus-visible:!-outline-offset-4"
          type="button"
          aria-label={t(visible ? "auth.hide" : "auth.show", {
            label: label.toLowerCase(),
          })}
          aria-controls={id}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? (
            <EyeOff size={19} aria-hidden="true" />
          ) : (
            <Eye size={19} aria-hidden="true" />
          )}
        </button>
      </div>
      <FieldError id={messageId} error={{ message: error }} />
      {!error && hint && (
        <p id={messageId} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </Field>
  );
}
