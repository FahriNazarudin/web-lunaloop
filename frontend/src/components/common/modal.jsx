import { useTranslation } from "react-i18next";
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

export default function Modal({
  title,
  description,
  children,
  onDismiss,
  busy = false,
  className = "",
}) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={cn(
        "app-dialog m-auto max-w-md overflow-auto overscroll-contain rounded-xl border border-outline bg-background p-5 text-ink shadow-lg backdrop:bg-black/50 sm:p-6",
        className,
      )}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!busy) onDismiss();
      }}
    >
      <header className="grid gap-1.5 pe-10">
        <h2 id={titleId} className="text-lg font-semibold leading-snug">
          {title}
        </h2>
        {description ? (
          <p
            id={descriptionId}
            className="break-anywhere text-sm leading-relaxed text-muted"
          >
            {description}
          </p>
        ) : null}
      </header>
      {children}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 size-11 text-control-muted hover:text-control-text"
        aria-label={t("common.closeDialog")}
        onClick={onDismiss}
        disabled={busy}
      >
        <X size={18} aria-hidden="true" />
      </Button>
    </dialog>
  );
}
