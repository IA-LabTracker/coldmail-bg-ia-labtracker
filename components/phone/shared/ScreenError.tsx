"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/phone/ui/button";

interface ScreenErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Used by every `error.tsx`. */
export function ScreenError({ error, reset }: ScreenErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-5 text-center">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">This screen didn&apos;t load</h1>
        <p className="text-muted-foreground">Check your connection and try again.</p>
      </div>
      <div className="flex gap-2">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" asChild>
          <Link href="/dashboard">Go to Dashboard</Link>
        </Button>
      </div>
      {process.env.NODE_ENV === "development" && (
        <pre className="max-w-full overflow-auto rounded-lg bg-muted p-3 text-left text-xs">
          {error.message}
        </pre>
      )}
    </div>
  );
}
