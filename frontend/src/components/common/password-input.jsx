import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Input from "./input";

export default function PasswordInput({
  name = "password",
  isLogin,
  label,
  ...props
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="grid gap-1.5">
      <label className="grid gap-1.5 text-sm font-semibold" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          className="!pe-12"
          type={visible ? "text" : "password"}
          name={name}
          required
          minLength={isLogin ? undefined : 8}
          maxLength={72}
          autoComplete={isLogin ? "current-password" : "new-password"}
          {...props}
        />
        <button
          className="absolute inset-y-0 right-px grid w-11 place-items-center rounded-lg text-muted hover:text-ink focus-visible:!-outline-offset-4"
          type="button"
          aria-label={
            visible
              ? `Sembunyikan ${label.toLowerCase()}`
              : `Tampilkan ${label.toLowerCase()}`
          }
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
    </div>
  );
}
