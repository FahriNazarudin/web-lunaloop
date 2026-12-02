import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({
  title,
  description,
  children,
  onDismiss,
  busy = false,
  className = "",
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`panel modal ${className}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onDismiss();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {description ? (
        <p id={descriptionId} className="page-intro">
          {description}
        </p>
      ) : null}
      {children}
      <button
        type="button"
        className="modal-close"
        aria-label="Tutup modal"
        onClick={onDismiss}
        disabled={busy}
      >
        <X size={22} aria-hidden="true" />
      </button>
    </dialog>
  );
}
