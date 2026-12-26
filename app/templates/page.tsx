"use client";

import { useMemo, useState } from "react";
import { FileText, Plus, Search } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FilterChips } from "@/components/shared/FilterChips";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { TemplateDetailModal } from "@/components/templates/TemplateDetailModal";
import { TemplateFormDialog } from "@/components/templates/TemplateFormDialog";
import { TemplateRow } from "@/components/templates/TemplateRow";
import { TEMPLATE_PLATFORMS } from "@/components/templates/platforms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTemplates } from "@/hooks/useTemplates";
import { EmailTemplate, EmailTemplatePlatform } from "@/types";

type PlatformFilter = "all" | EmailTemplatePlatform;

export default function TemplatesPage() {
  const {
    templates,
    loading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    setDefault,
    duplicateTemplate,
  } = useTemplates();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EmailTemplate | null>(null);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (platformFilter !== "all" && t.platform !== platformFilter) return false;
      if (!term) return true;
      return (
        t.name.toLowerCase().includes(term) ||
        t.subject.toLowerCase().includes(term) ||
        t.description.toLowerCase().includes(term)
      );
    });
  }, [templates, search, platformFilter]);

  const platformChips = useMemo(() => {
    const counts: Partial<Record<EmailTemplatePlatform, number>> = {};
    for (const t of templates) counts[t.platform] = (counts[t.platform] ?? 0) + 1;
    return [
      { value: "all" as PlatformFilter, label: "All", count: templates.length },
      ...TEMPLATE_PLATFORMS.filter(({ value }) => counts[value]).map(({ value, label }) => ({
        value: value as PlatformFilter,
        label,
        count: counts[value],
      })),
    ];
  }, [templates]);

  const openForm = (template: EmailTemplate | null) => {
    setEditingTemplate(template);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteTemplate(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <AppLayout>
      <Page>
        <PageHeader
          title="Templates"
          actions={
            <>
              <Button className="max-lg:hidden" onClick={() => openForm(null)}>
                New template
              </Button>
              <Button
                size="icon"
                className="rounded-full lg:hidden"
                aria-label="New template"
                onClick={() => openForm(null)}
              >
                <Plus className="h-[22px] w-[22px]" />
              </Button>
            </>
          }
        />

        {loading ? (
          <RowsSkeleton />
        ) : templates.length === 0 ? (
          <EmptyTable
            icon={FileText}
            title="No templates yet"
            description="Write a message once and use it in every campaign."
          />
        ) : (
          <div className="space-y-4">
            <div className="relative lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search templates"
                placeholder="Search templates"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <FilterChips
              label="Platform"
              options={platformChips}
              value={platformFilter}
              onChange={setPlatformFilter}
            />

            {filtered.length === 0 ? (
              <EmptyTable
                icon={FileText}
                title="No templates here"
                description="Try another platform or search."
              />
            ) : (
              <ul className="divide-y divide-border rounded-2xl bg-card px-4 lg:rounded-none lg:bg-transparent lg:px-0">
                {filtered.map((template) => (
                  <TemplateRow
                    key={template.id}
                    template={template}
                    onOpen={setPreviewTemplate}
                    onEdit={openForm}
                    onDuplicate={duplicateTemplate}
                    onSetDefault={setDefault}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </ul>
            )}
          </div>
        )}
      </Page>

      <TemplateFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingTemplate={editingTemplate}
        onSave={createTemplate}
        onUpdate={updateTemplate}
      />

      <TemplateDetailModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onEdit={openForm}
        onDuplicate={duplicateTemplate}
        onDelete={setDeleteTarget}
        onSetDefault={setDefault}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? "this template"}?`}
        description="Emails already sent with it stay as they are."
        onConfirm={confirmDelete}
      />
    </AppLayout>
  );
}
