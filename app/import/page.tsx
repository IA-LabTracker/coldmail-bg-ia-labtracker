"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGuest } from "@/hooks/useGuest";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { ImportRow, ImportValidation, ImportStatus } from "@/types";
import { AppLayout } from "@/components/AppLayout";
import { CampaignAssignBar } from "@/components/import/CampaignAssignBar";
import { ImportNavigation } from "@/components/import/ImportNavigation";
import { ImportStepReview } from "@/components/import/ImportStepReview";
import { ImportStepSave } from "@/components/import/ImportStepSave";
import { ImportStepUpload } from "@/components/import/ImportStepUpload";
import { ImportStepper } from "@/components/import/ImportStepper";
import { ImportField } from "@/components/import/importFields";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { parseImportFile } from "@/lib/importParser";
import { toast } from "sonner";

const BATCH_SIZE = 100;

export default function ImportPage() {
  const { user } = useAuth();
  const { isDemo } = useGuest();
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [validations, setValidations] = useState<ImportValidation[]>([]);
  const [totalRawRows, setTotalRawRows] = useState(0);
  const [filteredOutRows, setFilteredOutRows] = useState(0);
  const [status, setStatus] = useState<ImportStatus>("idle");
  const [importedCount, setImportedCount] = useState(0);
  const [error, setError] = useState("");
  const [defaultCampaign, setDefaultCampaign] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [dbCampaigns, setDbCampaigns] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchCampaigns = async () => {
      // RPC does DISTINCT + ORDER BY in Postgres — returns N strings
      // instead of N copies of every email's campaign_name.
      const { data } = await supabase.rpc("user_campaign_names");
      if (data) {
        setDbCampaigns(
          (data as { campaign_name: string }[])
            .map((r) => r.campaign_name)
            .filter(Boolean),
        );
      }
    };
    fetchCampaigns();
  }, [user]);

  const campaignSuggestions = useMemo(() => {
    const csvCampaigns = Array.from(
      new Set(rows.map((r) => r.campaign_name?.trim()).filter(Boolean)),
    );
    const all = new Set(dbCampaigns.concat(csvCampaigns));
    return Array.from(all).sort((a, b) => a.localeCompare(b));
  }, [dbCampaigns, rows]);

  const rowsWithoutCampaign = useMemo(
    () => rows.filter((r) => !r.campaign_name?.trim()).length,
    [rows],
  );

  const handleFileSelected = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus("parsing");
    setError("");
    setSelectedRows(new Set());

    try {
      const result = await parseImportFile(selectedFile);
      setRows(result.rows);
      setValidations(result.validations);
      setTotalRawRows(result.totalRawRows);
      setFilteredOutRows(result.filteredOutRows);

      if (result.rows.length === 0) {
        setError("No rows to import. Check that the Company Name column is filled in.");
        setStatus("idle");
        return;
      }
      setStatus("preview");
      setStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse file");
      setStatus("idle");
    }
  }, []);

  // Demo data for this screen is a sample file, opened at the review step.
  useEffect(() => {
    if (!isDemo) return;
    let cancelled = false;
    import("@/lib/guest/demoData").then(({ buildDemoImportFile }) => {
      if (!cancelled) handleFileSelected(buildDemoImportFile());
    });
    return () => {
      cancelled = true;
    };
  }, [isDemo, handleFileSelected]);

  const handleClear = useCallback(() => {
    setFile(null);
    setRows([]);
    setValidations([]);
    setTotalRawRows(0);
    setFilteredOutRows(0);
    setStatus("idle");
    setImportedCount(0);
    setError("");
    setSelectedRows(new Set());
    setStep(0);
  }, []);

  const handleRowUpdate = useCallback((rowIndex: number, field: ImportField, value: string) => {
    setRows((prev) => {
      const updated = [...prev];
      updated[rowIndex] = { ...updated[rowIndex], [field]: value };
      return updated;
    });
    setValidations((prev) => prev.filter((v) => !(v.rowIndex === rowIndex && v.field === field)));
  }, []);

  const handleSelectRow = useCallback((rowIndex: number) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(rowIndex)) {
        next.delete(rowIndex);
      } else {
        next.add(rowIndex);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback((rowIndexes: number[]) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      const areAllSelected = rowIndexes.every((index) => prev.has(index));
      for (const index of rowIndexes) {
        if (areAllSelected) next.delete(index);
        else next.add(index);
      }
      return next;
    });
  }, []);

  const handleCampaignAssign = useCallback(
    (campaignName: string) => {
      if (selectedRows.size === 0) return;
      setRows((prev) => {
        const updated = [...prev];
        selectedRows.forEach((rowIndex) => {
          updated[rowIndex] = { ...updated[rowIndex], campaign_name: campaignName };
        });
        return updated;
      });
      toast.success(`Campaign "${campaignName}" assigned to ${selectedRows.size} lead${selectedRows.size === 1 ? "" : "s"}`);
      setSelectedRows(new Set());
    },
    [selectedRows],
  );

  const handleClearSelection = useCallback(() => {
    setSelectedRows(new Set());
  }, []);

  const handleImport = useCallback(async () => {
    if (!user || !requireAccount()) return;

    if (rowsWithoutCampaign > 0 && !defaultCampaign.trim()) {
      toast.error(
        `${rowsWithoutCampaign} lead${rowsWithoutCampaign > 1 ? "s" : ""} without campaign. Assign campaigns or set a default campaign.`,
      );
      return;
    }

    setStatus("importing");
    setImportedCount(0);
    setError("");

    let totalInserted = 0;

    try {
      for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const batch = rows.slice(i, i + BATCH_SIZE).map((row) => ({
          user_id: user.id,
          company: row.company,
          email: row.email,
          region: row.region,
          industry: row.industry,
          keywords: row.keywords,
          status: row.status,
          response_content: "",
          lead_classification: "cold" as const,
          campaign_name: row.campaign_name?.trim() || defaultCampaign.trim(),
          notes: "",
          lead_name: row.lead_name || null,
          phone: row.phone || null,
          city: row.city || null,
          state: row.state || null,
          address: row.address || null,
          google_maps_url: row.google_maps_url || null,
          lead_category: row.lead_category || null,
        }));

        const { error: insertError } = await supabase
          .from("emails")
          .upsert(batch, {
            onConflict: "user_id,email",
            ignoreDuplicates: false,
          });
        if (insertError) throw insertError;

        totalInserted += batch.length;
        setImportedCount(totalInserted);
      }

      setStatus("success");
      toast.success(`Successfully imported ${totalInserted} leads (duplicates updated)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import data");
      setStatus("error");
    }
  }, [user, rows, defaultCampaign, rowsWithoutCampaign]);

  const goTo = (next: number) => {
    setSelectedRows(new Set());
    setStep(next);
  };

  return (
    <AppLayout>
      <Page className="max-lg:pb-0">
        <PageHeader title="Import leads" />
        <ImportStepper currentStep={step} />
        {error && <ErrorMessage message={error} />}

        {status === "parsing" ? (
          <RowsSkeleton />
        ) : (
          <>
            {step === 0 && (
              <ImportStepUpload
                file={file}
                onFileSelected={handleFileSelected}
                onError={setError}
                onClear={handleClear}
              />
            )}
            {step === 1 && (
              <ImportStepReview
                rows={rows}
                validations={validations}
                totalRawRows={totalRawRows}
                filteredOutRows={filteredOutRows}
                defaultCampaign={defaultCampaign}
                onDefaultCampaignChange={setDefaultCampaign}
                selectedRows={selectedRows}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onClearSelection={handleClearSelection}
                onRowUpdate={handleRowUpdate}
              />
            )}
            {step === 2 && (
              <ImportStepSave
                status={status}
                totalRows={rows.length}
                importedRows={importedCount}
                problemCount={validations.length}
                defaultCampaign={defaultCampaign}
                rowsWithoutCampaign={rowsWithoutCampaign}
              />
            )}
          </>
        )}

        {/* On phones it stays above the tab bar, whatever the length of the list. */}
        {rows.length > 0 && (
          <div className="sticky bottom-0 z-20 -mx-5 bg-background px-5 py-3 lg:mx-0 lg:bg-card lg:px-0">
            {selectedRows.size > 0 ? (
              <CampaignAssignBar
                selectedCount={selectedRows.size}
                campaignSuggestions={campaignSuggestions}
                onAssign={handleCampaignAssign}
                onClearSelection={handleClearSelection}
              />
            ) : (
              <ImportNavigation
                currentStep={step}
                totalRows={rows.length}
                status={status}
                onBack={() => goTo(step - 1)}
                onNext={() => goTo(step + 1)}
                onImport={handleImport}
                onReset={handleClear}
              />
            )}
          </div>
        )}
      </Page>
    </AppLayout>
  );
}
