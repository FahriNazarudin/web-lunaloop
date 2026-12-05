import { statusClasses } from "../common/status";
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
    request: { pending, error, id: requestId },
  } = useSelector((state) => state.auth);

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
      className="relative"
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
        className="grid size-11 place-items-center rounded-full border border-outline bg-subtle font-bold text-ink hover:bg-surface"
        type="button"
        aria-label="Menu admin"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
      >
        A
      </button>
      <div
        className="admin-account-panel absolute right-0 top-full z-20 mt-2 w-64 rounded-control border border-outline bg-surface p-1.5 shadow-lg"
        id={id}
        hidden={!open}
        inert={!open}
      >
        <button
          className="min-h-11 w-full rounded-control px-3 py-2 text-left text-sm text-ink hover:bg-subtle disabled:opacity-50"
          type="button"
          disabled={pending}
          onClick={() => dispatch(authRequested({ id, mode: "logout" }))}
        >
          {pending && requestId === id ? "Memproses…" : "Logout"}
        </button>
        {requestId === id && error ? (
          <p className={`${statusClasses("error")} !mb-0 mt-1`} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
