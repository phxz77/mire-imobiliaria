"use client";

export function ConfirmSubmit({ label, message, className }: { label: string; message: string; className?: string }) {
  return (
    <button
      className={className ?? "text-sm text-danger"}
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
