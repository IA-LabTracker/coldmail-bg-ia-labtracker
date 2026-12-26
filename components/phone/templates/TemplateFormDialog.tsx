"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { EmailTemplate, EmailTemplatePlatform } from "@/types";
import { CreateTemplateInput, UpdateTemplateInput } from "@/hooks/useTemplates";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/phone/ui/dialog";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/phone/ui/textarea";
import { Switch } from "@/components/phone/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/phone/ui/tabs";
import { TEMPLATE_PLATFORMS } from "@/components/phone/templates/platforms";
import { TemplatePlatformIcon } from "@/components/phone/templates/TemplatePlatformBadge";
import { TemplatePreview } from "@/components/phone/templates/TemplatePreview";

interface TemplateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTemplate: EmailTemplate | null;
  onSave: (input: CreateTemplateInput) => Promise<EmailTemplate | null>;
  onUpdate: (id: string, updates: UpdateTemplateInput) => Promise<boolean>;
}

const VARIABLES = [
  "{{company}}",
  "{{lead_name}}",
  "{{email}}",
  "{{region}}",
  "{{industry}}",
  "{{firstName}}",
  "{{lastName}}",
  "{{position}}",
];

export function TemplateFormDialog({
  open,
  onOpenChange,
  editingTemplate,
  onSave,
  onUpdate,
}: TemplateFormDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [platform, setPlatform] = useState<EmailTemplatePlatform>("any");
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<"edit" | "preview">("edit");

  useEffect(() => {
    if (open && editingTemplate) {
      setName(editingTemplate.name);
      setDescription(editingTemplate.description ?? "");
      setSubject(editingTemplate.subject ?? "");
      setBodyHtml(editingTemplate.body_html ?? "");
      setPlatform(editingTemplate.platform);
      setIsDefault(editingTemplate.is_default);
      setMode("edit");
    } else if (open) {
      setName("");
      setDescription("");
      setSubject("");
      setBodyHtml("");
      setPlatform("any");
      setIsDefault(false);
      setMode("edit");
    }
  }, [open, editingTemplate]);

  const isValid = name.trim().length > 0 && subject.trim().length > 0 && bodyHtml.trim().length > 0;
  const isEditing = !!editingTemplate;

  const handleInsertVariable = (variable: string) => {
    setBodyHtml((prev) => `${prev}${prev.endsWith(" ") || !prev ? "" : " "}${variable}`);
  };

  const handleSubmit = async () => {
    if (!isValid) return;
    setSaving(true);

    let success: boolean;
    if (editingTemplate) {
      success = await onUpdate(editingTemplate.id, {
        name,
        description,
        subject,
        body_html: bodyHtml,
        platform,
        is_default: isDefault,
      });
    } else {
      const result = await onSave({
        name,
        description,
        subject,
        body_html: bodyHtml,
        platform,
        is_default: isDefault,
      });
      success = !!result;
    }

    setSaving(false);
    if (success) onOpenChange(false);
  };

  const platformHint = TEMPLATE_PLATFORMS.find((option) => option.value === platform)?.hint;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="flex max-w-2xl flex-col overflow-hidden max-sm:h-[92dvh] sm:max-h-[90vh]"
      >
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit template" : "New template"}</DialogTitle>
        </DialogHeader>

        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as "edit" | "preview")}
          className="flex min-h-0 flex-1 flex-col"
        >
          <TabsList className="flex shrink-0 sm:self-start [&>button]:flex-1">
            <TabsTrigger value="edit">Write</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>

          <div className="-mx-1 mt-4 flex-1 overflow-y-auto px-1 pb-1">
            <TabsContent value="edit" className="mt-0 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tpl-name">Name</Label>
                  <Input
                    id="tpl-name"
                    placeholder="First email"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tpl-platform">Platform</Label>
                  <Select
                    value={platform}
                    onValueChange={(v) => setPlatform(v as EmailTemplatePlatform)}
                  >
                    <SelectTrigger id="tpl-platform" aria-describedby="tpl-platform-hint">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TEMPLATE_PLATFORMS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <span className="flex items-center gap-2">
                            <TemplatePlatformIcon platform={option.value} />
                            {option.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p id="tpl-platform-hint" className="text-[13px] text-muted-foreground">
                    {platformHint}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tpl-subject">Subject</Label>
                <Input
                  id="tpl-subject"
                  placeholder="Quick question about {{company}}"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tpl-body">Message</Label>
                <Textarea
                  id="tpl-body"
                  placeholder={"<p>Hi {{lead_name}},</p>\n<p>I wanted to ask...</p>"}
                  className="min-h-52 resize-y font-mono"
                  value={bodyHtml}
                  onChange={(e) => setBodyHtml(e.target.value)}
                />
                <p className="text-[13px] text-muted-foreground">
                  You can use HTML. Tap a variable to add it at the end.
                </p>
                <div className="flex flex-wrap gap-2">
                  {VARIABLES.map((variable) => (
                    <button
                      key={variable}
                      type="button"
                      onClick={() => handleInsertVariable(variable)}
                      className="flex h-11 items-center rounded-lg bg-muted px-3 text-[13px] transition-colors hover:bg-muted/70 active:opacity-60"
                    >
                      {variable}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tpl-description">
                  Note <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="tpl-description"
                  placeholder="When to use this template"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
                <span>
                  <span className="block text-sm font-medium">Use by default</span>
                  <span className="block text-[13px] text-muted-foreground">
                    Picked for this platform when you don&apos;t choose another.
                  </span>
                </span>
                <Switch checked={isDefault} onCheckedChange={setIsDefault} />
              </label>
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <TemplatePreview html={bodyHtml} subject={subject} />
            </TabsContent>
          </div>
        </Tabs>

        <Button onClick={handleSubmit} disabled={!isValid || saving} className="shrink-0">
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? "Save" : "Create template"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
