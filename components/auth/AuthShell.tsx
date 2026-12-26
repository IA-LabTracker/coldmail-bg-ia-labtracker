import Link from "next/link";
import { Logo } from "@/components/Logo";

interface AuthShellProps {
  title: string;
  children: React.ReactNode;
}

/** Sign-in and sign-up. Fills the screen on phones, a panel in the middle of it from `lg` up. */
export function AuthShell({ title, children }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-card lg:bg-background">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pb-8 pt-[max(2.5rem,env(safe-area-inset-top))] lg:flex-none lg:rounded-2xl lg:bg-card lg:p-10 lg:my-auto">
        <Logo className="[&_span]:text-2xl" />
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.03em]">{title}</h1>
        {children}
      </main>
      <footer className="flex justify-center gap-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[13px] text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} Cold Email Pro</span>
        <Link
          href="/terms"
          className="relative after:absolute after:-inset-3.5 after:content-[''] hover:underline"
        >
          Terms of use
        </Link>
      </footer>
    </div>
  );
}
