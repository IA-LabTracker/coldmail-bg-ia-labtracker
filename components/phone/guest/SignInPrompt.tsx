"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/phone/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/phone/ui/dialog";
import { useGuest } from "@/hooks/useGuest";
import { setSignInPromptOpen, signInHref, takeMenuButton } from "@/lib/guest/store";

/** Shown when a guest tries to save or send something. See `requireAccount`. */
export function SignInPrompt() {
  const { signInPromptOpen } = useGuest();
  const pathname = usePathname();
  const close = () => setSignInPromptOpen(false);

  return (
    <Dialog open={signInPromptOpen} onOpenChange={setSignInPromptOpen}>
      <DialogContent
        className="max-w-md"
        onCloseAutoFocus={(event) => {
          const menuButton = takeMenuButton();
          if (!menuButton) return;
          event.preventDefault();
          menuButton.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Sign in to do this</DialogTitle>
          <DialogDescription className="leading-relaxed">
            You&apos;re exploring as a guest, so nothing was saved or sent. Creating, changing, or
            sending anything needs an account.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <Button asChild>
            <Link href={signInHref(pathname)} onClick={close}>
              Sign in
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/signup" onClick={close}>
              Create account
            </Link>
          </Button>
          <Button variant="ghost" onClick={close}>
            Keep exploring
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
