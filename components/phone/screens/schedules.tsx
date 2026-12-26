"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Email, Schedule, ScheduleStatus, ScheduleType, SenderEmail } from "@/types";
import { AppLayout } from "@/components/phone/AppLayout";
import { CreateScheduleDialog } from "@/components/phone/schedules/CreateScheduleDialog";
import { ScheduleDetailModal } from "@/components/phone/schedules/ScheduleDetailModal";
import { ScheduleList } from "@/components/phone/schedules/ScheduleList";
import { ConfirmDeleteDialog } from "@/components/phone/shared/ConfirmDeleteDialog";
import { ErrorMessage } from "@/components/phone/shared/ErrorMessage";
import { FilterChips } from "@/components/phone/shared/FilterChips";
import { Page, PageHeader } from "@/components/phone/shared/Page";
import { RowsSkeleton } from "@/components/phone/shared/ScreenSkeleton";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { useScheduleActions } from "@/hooks/useScheduleActions";
import { scheduleStatus } from "@/lib/statusTone";

const STATUS_FILTERS: (ScheduleStatus | "all")[] = [
  "all",
  "active",
  "paused",
  "completed",
  "draft",
];

export default function SchedulesPage() {
  const { user } = useAuth();

  const [emails, setEmails] = useState<Email[]>([]);
  const [senderEmails, setSenderEmails] = useState<SenderEmail[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [webhookUrl, setWebhookUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ScheduleStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<ScheduleType | "all">("all");

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [detailSchedule, setDetailSchedule] = useState<Schedule | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  // The target outlives the dialog, so its name stays while the dialog closes.
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { saveSchedule, toggleStatus, deleteSchedule } = useScheduleActions({
    user,
    emails,
    senderEmails,
    webhookUrl,
    setSchedules,
  });

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");

    try {
      const [emailsResult, schedulesResult, settingsResult, senderEmailsResult] = await Promise.all(
        [
          supabase
            .from("emails")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("schedules")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
          supabase.from("settings").select("webhook_url").eq("user_id", user.id).maybeSingle(),
          supabase
            .from("sender_emails")
            .select("*")
            .eq("user_id", user.id)
            .order("is_default", { ascending: false })
            .order("created_at", { ascending: false }),
        ],
      );

      if (emailsResult.error) throw emailsResult.error;
      setEmails(emailsResult.data ?? []);

      // Schedules table may not exist yet — swallow and start empty.
      setSchedules(schedulesResult.error ? [] : (schedulesResult.data ?? []));

      if (!senderEmailsResult.error) setSenderEmails(senderEmailsResult.data ?? []);
      if (!settingsResult.error) {
        setWebhookUrl(settingsResult.data?.webhook_url?.trim() || null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaveSchedule = useCallback(
    async (data: Parameters<typeof saveSchedule>[0]) => {
      await saveSchedule(data, editingSchedule);
      setEditingSchedule(null);
    },
    [saveSchedule, editingSchedule],
  );

  const handleOpenCreate = useCallback(() => {
    setEditingSchedule(null);
    setCreateDialogOpen(true);
  }, []);

  const handleOpenEdit = useCallback((schedule: Schedule) => {
    setDetailOpen(false);
    setEditingSchedule(schedule);
    setCreateDialogOpen(true);
  }, []);

  const handleOpenDetail = useCallback((schedule: Schedule) => {
    setDetailSchedule(schedule);
    setDetailOpen(true);
  }, []);

  const handleToggleFromDetail = useCallback(() => {
    if (!detailSchedule) return;
    toggleStatus(detailSchedule);
    setDetailOpen(false);
  }, [detailSchedule, toggleStatus]);

  const handleRequestDelete = useCallback((schedule: Schedule) => {
    setDetailOpen(false);
    setDeleteTarget(schedule);
    setDeleteOpen(true);
  }, []);

  const matchingSchedules = useMemo(() => {
    const query = search.trim().toLowerCase();
    return schedules.filter(
      (schedule) =>
        (typeFilter === "all" || schedule.type === typeFilter) &&
        schedule.name.toLowerCase().includes(query),
    );
  }, [schedules, search, typeFilter]);

  const visibleSchedules = useMemo(
    () =>
      matchingSchedules.filter(
        (schedule) => statusFilter === "all" || schedule.status === statusFilter,
      ),
    [matchingSchedules, statusFilter],
  );

  const statusChips = STATUS_FILTERS.map((status) => ({
    value: status,
    label: status === "all" ? "All" : scheduleStatus(status).label,
    count:
      status === "all"
        ? matchingSchedules.length
        : matchingSchedules.filter((schedule) => schedule.status === status).length,
  }));

  return (
    <AppLayout>
      <Page>
        <PageHeader
          title="Schedules"
          actions={<Button onClick={handleOpenCreate}>New schedule</Button>}
        />

        {error && <ErrorMessage message={error} />}

        {loading ? (
          <RowsSkeleton />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  aria-label="Search schedules"
                  placeholder="Search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="pl-10"
                />
              </div>
              <Select
                value={typeFilter}
                onValueChange={(value) => setTypeFilter(value as ScheduleType | "all")}
              >
                <SelectTrigger aria-label="Repeats" className="w-36 shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any type</SelectItem>
                  <SelectItem value="one_time">Once</SelectItem>
                  <SelectItem value="recurring">Every week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <FilterChips
              label="Status"
              options={statusChips}
              value={statusFilter}
              onChange={setStatusFilter}
            />

            <ScheduleList
              schedules={visibleSchedules}
              isFiltered={schedules.length > 0}
              onOpen={handleOpenDetail}
              onEdit={handleOpenEdit}
              onToggleStatus={toggleStatus}
              onDelete={handleRequestDelete}
            />
          </div>
        )}
      </Page>

      <CreateScheduleDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        emails={emails}
        senderEmails={senderEmails}
        editingSchedule={editingSchedule}
        onSave={handleSaveSchedule}
      />

      <ScheduleDetailModal
        schedule={detailSchedule}
        senderEmails={senderEmails}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={() => detailSchedule && handleOpenEdit(detailSchedule)}
        onToggleStatus={handleToggleFromDetail}
        onDelete={() => detailSchedule && handleRequestDelete(detailSchedule)}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${deleteTarget?.name}?`}
        description="It stops sending. The leads stay in your list."
        onConfirm={() => deleteTarget && deleteSchedule(deleteTarget.id)}
      />
    </AppLayout>
  );
}
