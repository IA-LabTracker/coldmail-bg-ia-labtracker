"use client";

import { ReactNode, useRef } from "react";
import { AlertModal } from "@/components/phone/shared/AlertModal";

interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
}: ConfirmDeleteDialogProps) {
  // Callers clear the item as they close this, and its name would vanish before the dialog does.
  const shown = useRef({ title, description });
  if (open) shown.current = { title, description };

  return (
    <AlertModal open={open} onOpenChange={onOpenChange}>
      <AlertModal.Header>
        <AlertModal.Title>{shown.current.title}</AlertModal.Title>
        <AlertModal.Description>{shown.current.description}</AlertModal.Description>
      </AlertModal.Header>
      <AlertModal.Footer>
        <AlertModal.Cancel>Cancel</AlertModal.Cancel>
        <AlertModal.Action
          onClick={onConfirm}
          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
        >
          {confirmLabel}
        </AlertModal.Action>
      </AlertModal.Footer>
    </AlertModal>
  );
}
