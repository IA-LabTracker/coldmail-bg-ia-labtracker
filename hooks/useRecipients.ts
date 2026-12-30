"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { uniqueByAddress } from "@/lib/dispatch";
import { LeftOut, loadLeftOut, splitRecipients } from "@/lib/recipients";
import { Email } from "@/types";

const NOBODY: LeftOut = new Map();

/**
 * Who, of the selected leads, can get an email. Asks the database each time the dialog opens.
 * Until `isReady`, nothing should be sent.
 */
export function useRecipients(open: boolean, selectedEmails: Email[]) {
  const userId = useAuth().user?.id;
  const [leftOut, setLeftOut] = useState<LeftOut | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || !userId) return;
    let isCurrent = true;
    setLeftOut(null);
    setFailed(false);
    loadLeftOut(userId).then(
      (result) => isCurrent && setLeftOut(result),
      () => isCurrent && setFailed(true),
    );
    return () => {
      isCurrent = false;
    };
  }, [open, userId]);

  const unique = useMemo(() => uniqueByAddress(selectedEmails), [selectedEmails]);
  const recipients = useMemo(() => splitRecipients(unique, leftOut ?? NOBODY), [unique, leftOut]);

  return {
    ...recipients,
    repeatedCount: selectedEmails.length - unique.length,
    isReady: leftOut !== null,
    failed,
  };
}
