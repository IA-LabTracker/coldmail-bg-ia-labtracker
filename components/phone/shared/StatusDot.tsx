import { cn } from "@/lib/utils";
import { Tone } from "@/lib/statusTone";

const DOT_CLASS: Record<Tone, string> = {
  good: "bg-good",
  warn: "bg-warn",
  bad: "bg-bad",
  info: "bg-info",
  idle: "bg-idle",
};

interface StatusDotProps {
  tone: Tone;
  /** Always given: the colour alone says nothing to someone who can't tell it apart. */
  label: React.ReactNode;
  className?: string;
}

/** The one way to show a status: a coloured dot and its name in plain text. */
export function StatusDot({ tone, label, className }: StatusDotProps) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground",
        className,
      )}
    >
      <span aria-hidden className={cn("h-2 w-2 shrink-0 rounded-full", DOT_CLASS[tone])} />
      <span className="truncate">{label}</span>
    </span>
  );
}
