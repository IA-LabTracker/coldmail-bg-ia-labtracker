import { cn } from "@/lib/utils";

/** Padding and maximum width of a screen. */
export function Page({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-5xl space-y-6 px-5 pb-10 pt-2 lg:px-10 lg:py-12",
        className,
      )}
    >
      {children}
    </div>
  );
}

interface PageHeaderProps {
  title: React.ReactNode;
  /** Only for what the title and the screen don't already say. */
  description?: React.ReactNode;
  /** Buttons at the end of the title's line. */
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      {/* On phones, buttons that don't fit beside the title go below it. */}
      <div className="min-w-0 flex-auto lg:flex-1">
        <h1 className="text-balance break-words text-[2rem] font-bold leading-tight tracking-[-0.03em] lg:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-1.5 text-muted-foreground lg:text-base">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2 pt-0.5">{actions}</div>}
    </header>
  );
}

interface SectionProps {
  title: string;
  /** Sits at the end of the title's line. */
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function Section({ title, aside, className, children }: SectionProps) {
  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-semibold">{title}</h2>
        {aside && <div className="text-sm text-muted-foreground">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

/**
 * Rows divided by hairlines: a white panel on phones, straight on the page from `lg` up,
 * where the page is already white. One of these replaces a stack of cards.
 */
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "divide-y divide-border rounded-2xl bg-card px-4 lg:rounded-none lg:bg-transparent lg:px-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
