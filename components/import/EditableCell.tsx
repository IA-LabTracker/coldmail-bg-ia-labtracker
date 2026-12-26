"use client";

import { useRef, useState } from "react";
import { ImportValidation } from "@/types";
import { cn } from "@/lib/utils";

interface EditableCellProps {
  /** Column and row, for screen readers. */
  label: string;
  value: string;
  problem?: ImportValidation;
  onChange: (value: string) => void;
}

/** Click to edit. Enter or leaving the field saves, Escape gives up. */
export function EditableCell({ label, value, problem, onChange }: EditableCellProps) {
  const [draft, setDraft] = useState<string | null>(null);
  /** Set by the keyboard, so that closing the field doesn't lose the place in the table. */
  const returnFocus = useRef(false);

  const close = (save: boolean) => {
    if (draft === null) return;
    if (save && draft !== value) onChange(draft);
    setDraft(null);
  };

  if (draft !== null) {
    return (
      <input
        autoFocus
        aria-label={label}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => close(!returnFocus.current)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== "Escape") return;
          // Or the same Enter would press the button that takes the focus, and open the field again.
          event.preventDefault();
          returnFocus.current = true;
          close(event.key === "Enter");
        }}
        className="h-8 w-full min-w-[8rem] rounded-md bg-muted px-2 text-[13px] outline-none ring-2 ring-ring"
      />
    );
  }

  return (
    <button
      type="button"
      ref={(button) => {
        if (!button || !returnFocus.current) return;
        returnFocus.current = false;
        button.focus();
      }}
      onClick={() => setDraft(value)}
      aria-label={`${label}: ${value || problem?.message || "empty"}`}
      className={cn(
        "block h-8 w-full max-w-[16rem] truncate rounded-md px-2 text-left text-[13px] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
        problem && "bg-warn/15",
        problem?.severity === "error" && "bg-bad/10 text-danger",
      )}
    >
      {value || problem?.message || <span className="text-muted-foreground">Add</span>}
    </button>
  );
}
