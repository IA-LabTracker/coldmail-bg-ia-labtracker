import { Logo } from "@/components/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <Logo className="animate-pulse" />
    </div>
  );
}
