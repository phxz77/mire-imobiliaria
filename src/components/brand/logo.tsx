import { cn } from "@/lib/format";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M8 40.5V15.5L24 29.5 40 15.5V40.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 40.5H40" stroke="currentColor" strokeWidth="1.6" />
      <path d="M24 8.2 26.4 10.6 24 13 21.6 10.6 24 8.2Z" fill="#9A7844" />
    </svg>
  );
}

export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", tone === "light" ? "text-paper" : "text-ink", className)}>
      <Mark className="h-10 w-10 shrink-0" />
      <span className="leading-none">
        <span className="block font-serif text-[1.45rem] tracking-[0.28em]">MIRE</span>
        <span className="mt-1 hidden text-[9px] uppercase tracking-[0.34em] opacity-70 sm:block">Imobiliária</span>
      </span>
    </span>
  );
}
