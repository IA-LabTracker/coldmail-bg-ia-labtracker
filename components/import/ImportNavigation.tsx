"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { ImportStatus } from "@/types";
import { Button } from "@/components/ui/button";

interface ImportNavigationProps {
  currentStep: number;
  totalRows: number;
  status: ImportStatus;
  onBack: () => void;
  onNext: () => void;
  onImport: () => void;
  onReset: () => void;
}

export function ImportNavigation({
  currentStep,
  totalRows,
  status,
  onBack,
  onNext,
  onImport,
  onReset,
}: ImportNavigationProps) {
  if (status === "success") {
    return (
      <div className="flex flex-col gap-2 lg:flex-row lg:justify-center">
        <Button asChild>
          <Link href="/leads">See your leads</Link>
        </Button>
        <Button variant="outline" onClick={onReset}>
          Import another file
        </Button>
      </div>
    );
  }

  const isImporting = status === "importing";

  return (
    <div className="flex gap-2">
      {currentStep > 0 && (
        <Button variant="outline" onClick={onBack} disabled={isImporting}>
          Back
        </Button>
      )}
      {currentStep < 2 ? (
        <Button onClick={onNext} className="max-lg:flex-1">
          Continue
        </Button>
      ) : (
        <Button onClick={onImport} disabled={isImporting} className="max-lg:flex-1">
          {isImporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save {totalRows.toLocaleString()} {totalRows === 1 ? "lead" : "leads"}
        </Button>
      )}
    </div>
  );
}
