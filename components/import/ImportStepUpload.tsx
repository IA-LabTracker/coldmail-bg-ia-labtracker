"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { Panel } from "@/components/shared/Page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACCEPTED_EXTENSIONS = [".csv", ".xlsx", ".xls"];

function isAccepted(file: File): boolean {
  return ACCEPTED_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext));
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface ImportStepUploadProps {
  file: File | null;
  onFileSelected: (file: File) => void;
  onError: (message: string) => void;
  onClear: () => void;
}

export function ImportStepUpload({ file, onFileSelected, onError, onClear }: ImportStepUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const accept = (selected: File | undefined) => {
    if (!selected) return;
    if (isAccepted(selected)) onFileSelected(selected);
    else onError("That file type can't be read. Use a CSV or Excel file.");
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    accept(event.dataTransfer.files[0]);
  };

  return (
    <div className="space-y-3">
      {file ? (
        <Panel>
          <div className="flex items-center gap-4 py-4">
            <FileSpreadsheet className="h-6 w-6 shrink-0 text-muted-foreground" strokeWidth={1.5} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{file.name}</p>
              <p className="text-[13px] text-muted-foreground">{formatFileSize(file.size)}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onClear}>
              Remove
            </Button>
          </div>
        </Panel>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "flex min-h-[18rem] w-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 text-center outline-none transition-colors focus-visible:border-ring",
            isDragOver
              ? "border-primary bg-highlight"
              : "border-input bg-card hover:border-primary",
          )}
        >
          <Upload className="h-8 w-8 text-link" strokeWidth={1.5} />
          <span>
            <span className="block text-lg font-semibold">Choose a file</span>
            <span className="mt-0.5 block text-sm text-muted-foreground max-lg:hidden">
              or drop it here
            </span>
          </span>
        </button>
      )}

      <p className="text-[13px] text-muted-foreground">
        CSV or Excel, up to 50 MB and 100,000 rows. Rows without a company name are skipped.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(",")}
        aria-label="File with leads"
        onChange={(event) => {
          accept(event.target.files?.[0]);
          // Lets the same file be picked again after it is fixed.
          event.target.value = "";
        }}
        className="hidden"
      />
    </div>
  );
}
