
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, LoaderCircle, X } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  isLoading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}

function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  isLoading = false,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const isDanger = tone === "danger";

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) {
          onClose();
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[var(--border)] p-5">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isDanger
                  ? "bg-red-500/10 text-red-500"
                  : "bg-[var(--gold-soft)] text-[var(--foreground)]"
              }`}
            >
              <AlertTriangle size={21} />
            </span>

            <div>
              <h2
                id="confirm-dialog-title"
                className="font-semibold"
              >
                {title}
              </h2>

              <p
                id="confirm-dialog-description"
                className="mt-1 text-sm leading-6 text-[var(--muted)]"
              >
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {children && (
          <div className="p-5">
            {children}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-[var(--border)] p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isDanger
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90"
            }`}
          >
            {isLoading && (
              <LoaderCircle size={16} className="animate-spin" />
            )}
            {isLoading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}

export default ConfirmDialog;
