"use client";

import { EmailTemplate } from "@/types";
import { formatDateOnly } from "@/lib/formatDate";
import { TemplatePlatformBadge } from "@/components/phone/templates/TemplatePlatformBadge";
import { TemplatePreview } from "@/components/phone/templates/TemplatePreview";
import { Badge } from "@/components/phone/ui/badge";
import { Button } from "@/components/phone/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/phone/ui/dialog";

interface TemplateDetailModalProps {
  template: EmailTemplate | null;
  onClose: () => void;
  onEdit: (template: EmailTemplate) => void;
  onDuplicate: (id: string) => void;
  onDelete: (template: EmailTemplate) => void;
  onSetDefault: (id: string) => void;
}

export function TemplateDetailModal({
  template,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onSetDefault,
}: TemplateDetailModalProps) {
  if (!template) return null;

  const closeThen = (action: () => void) => () => {
    onClose();
    action();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-w-2xl flex-col sm:max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{template.name}</DialogTitle>
          <DialogDescription>
            {template.description || `Updated ${formatDateOnly(template.updated_at)}`}
          </DialogDescription>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <TemplatePlatformBadge platform={template.platform} />
            {template.is_default && <Badge variant="secondary">Default</Badge>}
          </div>
        </DialogHeader>

        <TemplatePreview html={template.body_html} subject={template.subject} />

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="text-danger max-sm:flex-1"
            onClick={closeThen(() => onDelete(template))}
          >
            Delete
          </Button>
          {!template.is_default && (
            <Button
              variant="outline"
              className="max-sm:flex-1"
              onClick={closeThen(() => onSetDefault(template.id))}
            >
              Set as default
            </Button>
          )}
          <Button
            variant="outline"
            className="max-sm:flex-1 sm:ml-auto"
            onClick={closeThen(() => onDuplicate(template.id))}
          >
            Duplicate
          </Button>
          <Button className="max-sm:basis-full" onClick={closeThen(() => onEdit(template))}>
            Edit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
