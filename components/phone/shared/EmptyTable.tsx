import { type LucideIcon } from "lucide-react";

interface EmptyTableProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Shown in place of a list or table that has no rows. */
export function EmptyTable({ icon: Icon, title, description }: EmptyTableProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-card px-4 py-16 text-center">
      <Icon className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
      <p className="mt-4 text-base font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
