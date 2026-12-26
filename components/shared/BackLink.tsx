import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** Goes above the title of a detail screen. */
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="-ml-1.5 inline-flex h-11 items-center gap-0.5 rounded-lg pr-2 font-medium text-link transition-opacity active:opacity-60 lg:h-8 lg:text-sm lg:text-muted-foreground lg:hover:text-foreground"
    >
      <ChevronLeft className="h-5 w-5 lg:h-4 lg:w-4" />
      {children}
    </Link>
  );
}
