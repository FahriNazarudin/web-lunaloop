import { useEffect, useId, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authRequested } from "../../store/auth/actions";

export default function AdminAccount() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const id = useId();
  const dispatch = useDispatch();
  const {
    pending,
    error,
    id: requestId,
  } = useSelector((state) => state.auth.request);

  useEffect(() => {
    if (!open) return;

    function dismiss(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div
      className="admin-account"
      ref={containerRef}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          buttonRef.current.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        className="admin-avatar"
        type="button"
        aria-label="Menu admin"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
      >
        A
      </button>
      <div className="admin-account-dropdown" id={id} hidden={!open}>
        <button
          type="button"
          disabled={pending}
          onClick={() => dispatch(authRequested({ id, mode: "logout" }))}
        >
          {pending && requestId === id ? "Memproses…" : "Logout"}
        </button>
        {requestId === id && error ? (
          <p className="message message-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
