"use client";

import { useCallback, useMemo, useState } from "react";
import { MessageSquare, Search, SlidersHorizontal } from "lucide-react";
import { AppLayout } from "@/components/phone/AppLayout";
import { LinkedInDetailModal } from "@/components/phone/linkedin-table/LinkedInDetailModal";
import { LinkedInFilterDialog } from "@/components/phone/linkedin-table/LinkedInFilterDialog";
import { LinkedInList, personName } from "@/components/phone/linkedin-table/LinkedInList";
import { ConfirmDeleteDialog } from "@/components/phone/shared/ConfirmDeleteDialog";
import { EmptyTable } from "@/components/phone/shared/EmptyTable";
import { ErrorMessage } from "@/components/phone/shared/ErrorMessage";
import { FilterChips } from "@/components/phone/shared/FilterChips";
import { Page, PageHeader } from "@/components/phone/shared/Page";
import { RowsSkeleton } from "@/components/phone/shared/ScreenSkeleton";
import { SelectionBar } from "@/components/phone/shared/SelectionBar";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import { usePhoneLinkedInMessages } from "@/hooks/usePhoneLinkedInMessages";
import { useSelection } from "@/hooks/useSelection";
import {
  LinkedInFilters,
  NO_LINKEDIN_FILTERS,
  filterLinkedInMessages,
} from "@/lib/linkedInFilters";
import { linkedInStatus } from "@/lib/statusTone";
import { LinkedInMessage } from "@/types";

const STATUSES = ["pending", "sent", "delivered", "read", "replied", "failed"];

export default function LinkedInPage() {
  const { messages, loading, error, refetch, deleteOne, deleteMany } = usePhoneLinkedInMessages();
  const [filters, setFilters] = useState<LinkedInFilters>(NO_LINKEDIN_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [detail, setDetail] = useState<LinkedInMessage | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LinkedInMessage | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const {
    selectedIds,
    selectedItems,
    isAllSelected,
    toggleSelection,
    toggleSelectAllVisible,
    clearSelection,
  } = useSelection(messages);

  const { people, total, statusCounts } = useMemo(
    () => filterLinkedInMessages(messages, filters),
    [messages, filters],
  );

  const updateFilters = useCallback((patch: Partial<LinkedInFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
  }, []);

  const statusChips = [
    { value: "", label: "All", count: total },
    ...STATUSES.map((status) => ({
      value: status,
      label: linkedInStatus(status).label,
      count: statusCounts[status] ?? 0,
    })),
  ];
  const activeFilterCount = [filters.classification, filters.dateRange].filter(Boolean).length;

  const stopSelecting = () => {
    clearSelection();
    setIsSelecting(false);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteOne(deleteTarget.id);
    setDeleteTarget(null);
  };

  const confirmBulkDelete = async () => {
    await deleteMany(selectedIds);
    setBulkDeleteOpen(false);
  };

  const peopleCount = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

  return (
    <AppLayout>
      <Page className="max-w-6xl">
        <PageHeader title="LinkedIn" />

        {error && <ErrorMessage message={error} />}

        {loading ? (
          <RowsSkeleton rows={8} />
        ) : messages.length === 0 ? (
          <EmptyTable
            icon={MessageSquare}
            title="No messages yet"
            description="People you contact on LinkedIn show up here."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  aria-label="Search people"
                  placeholder="Search people"
                  value={filters.search}
                  onChange={(event) => updateFilters({ search: event.target.value })}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setFilterOpen(true)}
                className="gap-2 px-3.5"
              >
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
                className="px-2 text-link"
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

            <LinkedInList
              people={people}
              selectedIds={selectedIds}
              isAllSelected={isAllSelected(people)}
              isSelecting={isSelecting}
              onSelectAll={() => toggleSelectAllVisible(people)}
              onSelect={toggleSelection}
              onOpen={(person) => {
                setDetail(person);
                setDetailOpen(true);
              }}
            />

            {/* After the list, so it floats over the end of it while the page scrolls. */}
            {selectedItems.length > 0 && (
              <div className="sticky bottom-3 z-20">
                <SelectionBar label={`${peopleCount(selectedItems.length)} selected`}>
                  <Button
                    onClick={stopSelecting}
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                  >
                    Clear
                  </Button>
                  <Button
                    onClick={() => setBulkDeleteOpen(true)}
                    variant="outline"
                    size="sm"
                    className="text-danger"
                  >
                    Delete
                  </Button>
                </SelectionBar>
              </div>
            )}
          </div>
        )}
      </Page>

      <LinkedInFilterDialog
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        onChange={updateFilters}
        resultCount={people.length}
      />

      <LinkedInDetailModal
        message={detail}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onUpdate={refetch}
        onDelete={(person) => {
          setDetailOpen(false);
          setDeleteTarget(person);
        }}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget ? personName(deleteTarget) : "this person"}?`}
        description="The person and the conversation are removed from Coldmail for good. Nothing changes on LinkedIn."
        onConfirm={confirmDelete}
      />

      <ConfirmDeleteDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title={`Delete ${peopleCount(selectedItems.length)}?`}
        description="The people and their conversations are removed from Coldmail for good. Nothing changes on LinkedIn."
        onConfirm={confirmBulkDelete}
      />
    </AppLayout>
  );
}
