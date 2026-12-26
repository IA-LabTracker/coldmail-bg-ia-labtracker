"use client";

import { useCallback, useMemo, useState } from "react";
import { Search, SlidersHorizontal, Users } from "lucide-react";
import { Email, SenderEmail } from "@/types";
import { BulkActions } from "@/components/dashboard/BulkActions";
import { EmailDetailModal } from "@/components/dashboard/EmailDetailModal";
import { LeadFilterDialog } from "@/components/leads/LeadFilterDialog";
import { LeadList } from "@/components/leads/LeadList";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FilterChips } from "@/components/shared/FilterChips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLeadActions } from "@/hooks/useLeadActions";
import { useEmailSelection } from "@/hooks/useEmailSelection";
import { LeadFilters, NO_LEAD_FILTERS, filterLeads } from "@/lib/leadFilters";
import { emailStatus } from "@/lib/statusTone";

const STATUSES = ["researched", "scheduled", "sent", "opened", "replied", "bounced"];
/** Shown even at zero. The others only appear when some lead is in them. */
const ALWAYS_SHOWN = ["researched", "sent", "opened", "replied"];

interface LeadBrowserProps {
  emails: Email[];
  setEmails: React.Dispatch<React.SetStateAction<Email[]>>;
  onRefresh: () => void;
  onError: (message: string) => void;
  /** Where leads come from, shown when there are none. */
  emptyDescription: string;
  senderEmails?: SenderEmail[];
  /** Given where leads can be from any campaign: adds the filter and the column. */
  campaignNames?: string[];
  /** Replaces the default actions for the selected leads. */
  renderSelectionBar?: (selected: Email[], clear: () => void) => React.ReactNode;
}

/** Search, filter, open, select and delete leads. Used wherever there is a list of them. */
export function LeadBrowser({
  emails,
  setEmails,
  onRefresh,
  onError,
  emptyDescription,
  senderEmails,
  campaignNames,
  renderSelectionBar,
}: LeadBrowserProps) {
  const [filters, setFilters] = useState<LeadFilters>(NO_LEAD_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [detail, setDetail] = useState<Email | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Email | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const {
    selectedIds,
    selectedEmails,
    isAllSelected,
    toggleEmailSelection,
    toggleSelectAllVisible,
    clearSelection,
  } = useEmailSelection(emails);

  const stopSelecting = useCallback(() => {
    clearSelection();
    setIsSelecting(false);
  }, [clearSelection]);

  const { deleteOne, deleteMany } = useLeadActions({
    setEmails,
    setError: onError,
    clearSelection: stopSelecting,
  });

  const { leads, total, statusCounts } = useMemo(
    () => filterLeads(emails, filters),
    [emails, filters],
  );

  const updateFilters = useCallback((patch: Partial<LeadFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
  }, []);

  const statusChips = [
    { value: "", label: "All", count: total },
    ...STATUSES.filter(
      (status) =>
        ALWAYS_SHOWN.includes(status) || statusCounts[status] || filters.status === status,
    ).map((status) => ({
      value: status,
      label: emailStatus(status).label,
      count: statusCounts[status] ?? 0,
    })),
  ];

  const activeFilterCount = [
    filters.classification,
    filters.clientStep,
    filters.campaign,
    filters.dateRange,
  ].filter(Boolean).length;

  const openLead = useCallback((lead: Email) => {
    setDetail(lead);
    setDetailOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteOne(deleteTarget);
    setDeleteTarget(null);
  };

  const confirmBulkDelete = async () => {
    await deleteMany(selectedIds);
    setBulkDeleteOpen(false);
  };

  if (emails.length === 0) {
    return <EmptyTable icon={Users} title="No leads yet" description={emptyDescription} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search leads"
            placeholder="Search leads"
            value={filters.search}
            onChange={(event) => updateFilters({ search: event.target.value })}
            className="pl-10"
          />
        </div>
        <Button variant="outline" onClick={() => setFilterOpen(true)} className="gap-2 px-3.5">
          <SlidersHorizontal className="h-[18px] w-[18px]" />
          <span className="max-sm:sr-only">Filter</span>
          {activeFilterCount > 0 && (
            <span className="text-link">
              {activeFilterCount}
              <span className="sr-only"> active</span>
            </span>
          )}
        </Button>
        <Button
          variant="ghost"
          className="px-2 text-link lg:hidden"
          onClick={() => (isSelecting ? stopSelecting() : setIsSelecting(true))}
        >
          {isSelecting ? "Done" : "Select"}
        </Button>
      </div>

      <FilterChips
        label="Status"
        options={statusChips}
        value={filters.status}
        onChange={(status) => updateFilters({ status })}
      />

      <LeadList
        leads={leads}
        selectedIds={selectedIds}
        isAllSelected={isAllSelected(leads)}
        isSelecting={isSelecting}
        showCampaign={!!campaignNames}
        onSelectAll={() => toggleSelectAllVisible(leads)}
        onSelect={toggleEmailSelection}
        onOpen={openLead}
        onDelete={setDeleteTarget}
      />

      {/* After the list, so it floats over the end of it while the page scrolls. */}
      {selectedEmails.length > 0 && (
        <div className="sticky bottom-3 z-20 lg:bottom-6">
          {renderSelectionBar ? (
            renderSelectionBar(selectedEmails, stopSelecting)
          ) : (
            <BulkActions
              selectedEmails={selectedEmails}
              onClear={stopSelecting}
              onBulkDelete={() => setBulkDeleteOpen(true)}
            />
          )}
        </div>
      )}

      <LeadFilterDialog
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        onChange={updateFilters}
        campaignNames={campaignNames}
        resultCount={leads.length}
      />

      <EmailDetailModal
        email={detail}
        senderEmails={senderEmails}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onUpdate={onRefresh}
        onDelete={(lead) => {
          setDetailOpen(false);
          setDeleteTarget(lead);
        }}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.lead_name || deleteTarget?.company}?`}
        description="The lead and its conversation are removed for good."
        onConfirm={confirmDelete}
      />

      <ConfirmDeleteDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title={`Delete ${selectedEmails.length} ${selectedEmails.length === 1 ? "lead" : "leads"}?`}
        description="The leads and their conversations are removed for good."
        onConfirm={confirmBulkDelete}
      />
    </div>
  );
}
