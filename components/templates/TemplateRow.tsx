"use client";

import { MoreHorizontal } from "lucide-react";
import { EmailTemplate } from "@/types";
import { formatDateOnly } from "@/lib/formatDate";
import { TemplatePlatformBadge } from "@/components/templates/TemplatePlatformBadge";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TemplateRowProps {
  template: EmailTemplate;
  onOpen: (template: EmailTemplate) => void;
  onEdit: (template: EmailTemplate) => void;
  onDuplicate: (id: string) => void;
  onSetDefault: (id: string) => void;
  onDelete: (template: EmailTemplate) => void;
}

/** Pressing the row opens the preview. */
export function TemplateRow({
  template,
  onOpen,
  onEdit,
  onDuplicate,
  onSetDefault,
  onDelete,
}: TemplateRowProps) {
  return (
    <li className="group relative flex items-center gap-4 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen(template)}
            className="truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:lg:text-link lg:text-sm"
          >
            {template.name}
          </button>
          {template.is_default && <Badge variant="secondary">Default</Badge>}
        </div>
        <p className="truncate text-sm text-muted-foreground">{template.subject || "No subject"}</p>
        <TemplatePlatformBadge platform={template.platform} className="mt-1 lg:hidden" />
      </div>

      <TemplatePlatformBadge platform={template.platform} className="w-32 max-lg:hidden" />
      <span className="w-28 text-sm text-muted-foreground max-lg:hidden">
        {formatDateOnly(template.updated_at)}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Options for ${template.name}`}
          className="z-10 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:h-9 lg:w-9"
        >
          <MoreHorizontal className="h-5 w-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={() => onEdit(template)}>Edit</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onDuplicate(template.id)}>Duplicate</DropdownMenuItem>
          {!template.is_default && (
            <DropdownMenuItem onClick={() => onSetDefault(template.id)}>
              Set as default
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-danger focus:text-danger"
            onClick={() => onDelete(template)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}
