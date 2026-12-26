"use client";

import { useState } from "react";
import { ImportRow, ImportValidation } from "@/types";
import { IMPORT_FIELDS, ImportField } from "@/components/phone/import/importFields";
import { Button } from "@/components/phone/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/phone/ui/dialog";
import { Input } from "@/components/phone/ui/input";
import { Label } from "@/components/ui/label";

interface EditRowDialogProps {
  row: ImportRow;
  rowNumber: number;
  problems: ImportValidation[];
  onChange: (field: ImportField, value: string) => void;
  onClose: () => void;
}

const INPUT_MODES: Partial<Record<ImportField, "email" | "tel">> = { email: "email", phone: "tel" };

/** Mount it only while open: the fields start from the row it is given. */
export function EditRowDialog({ row, rowNumber, problems, onChange, onClose }: EditRowDialogProps) {
  const [draft, setDraft] = useState(row);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    for (const { key } of IMPORT_FIELDS) {
      if (draft[key] !== row[key]) onChange(key, draft[key]);
    }
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Row {rowNumber}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {IMPORT_FIELDS.map(({ key, label }) => {
            const problem = problems.find((item) => item.field === key);
            return (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`row-${key}`}>{label}</Label>
                <Input
                  id={`row-${key}`}
                  value={draft[key]}
                  inputMode={INPUT_MODES[key]}
                  aria-describedby={problem ? `row-${key}-problem` : undefined}
                  onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                />
                {problem && (
                  <p id={`row-${key}-problem`} className="text-[13px] text-danger">
                    {problem.message}
                  </p>
                )}
              </div>
            );
          })}
          {row.keywords.length > 0 && (
            <div className="space-y-1">
              <p className="text-sm font-medium">Keywords</p>
              <p className="text-sm text-muted-foreground">{row.keywords.join(", ")}</p>
            </div>
          )}
          <Button type="submit" className="w-full">
            Done
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
