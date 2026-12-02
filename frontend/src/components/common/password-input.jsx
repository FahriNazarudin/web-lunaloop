import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordInput({ id, isLogin, label }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id}>{label}</label>
      <div className={isLogin ? "password-field" : undefined}>
        <input
          id={id}
          type={visible ? "text" : "password"}
          name="password"
          placeholder={isLogin ? "Kata sandi akunmu" : "Minimal 8 karakter"}
          required
          minLength={isLogin ? undefined : 8}
          maxLength={72}
          autoComplete={isLogin ? "current-password" : "new-password"}
        />
        {isLogin ? (
          <button
            type="button"
            aria-label={
              visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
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
        ) : null}
      </div>
    </div>
  );
}
