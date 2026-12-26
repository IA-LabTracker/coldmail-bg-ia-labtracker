"use client";

import { useState, useEffect } from "react";
import { SenderEmail, SenderEmailProvider, SenderEmailPlatform } from "@/types";
import { CreateSenderEmailInput, UpdateSenderEmailInput } from "@/hooks/useSenderEmails";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/phone/ui/dialog";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { Loader2 } from "lucide-react";
import { PlatformIndicator } from "@/components/phone/sender-emails/PlatformIndicator";

interface CreateSenderEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEmail: SenderEmail | null;
  onSave: (input: CreateSenderEmailInput) => Promise<boolean>;
  onUpdate: (id: string, updates: UpdateSenderEmailInput) => Promise<boolean>;
}

const PROVIDER_OPTIONS: { value: SenderEmailProvider; label: string }[] = [
  { value: "google", label: "Google / Gmail" },
  { value: "outlook", label: "Outlook" },
  { value: "manual", label: "Manual / SMTP" },
  { value: "resend", label: "Resend" },
  { value: "zapmail", label: "Zapmail" },
  { value: "ses", label: "Amazon SES" },
  { value: "mailgun", label: "Mailgun" },
  { value: "smtp", label: "Custom SMTP" },
];

const PLATFORM_OPTIONS: { value: SenderEmailPlatform; label: string }[] = [
  { value: "none", label: "None" },
  { value: "google", label: "Google / Gmail" },
  { value: "outlook", label: "Outlook" },
  { value: "smartlead", label: "SmartLead" },
  { value: "resend", label: "Resend" },
  { value: "zapmail", label: "Zapmail" },
];

export function CreateSenderEmailDialog({
  open,
  onOpenChange,
  editingEmail,
  onSave,
  onUpdate,
}: CreateSenderEmailDialogProps) {
  const [emailAddress, setEmailAddress] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [provider, setProvider] = useState<SenderEmailProvider>("manual");
  const [platform, setPlatform] = useState<SenderEmailPlatform>("none");
  const [dailyLimit, setDailyLimit] = useState(0);
  const [providerId, setProviderId] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && editingEmail) {
      setEmailAddress(editingEmail.email_address);
      setDisplayName(editingEmail.display_name);
      setProvider(editingEmail.provider);
      setPlatform(editingEmail.platform ?? "none");
      setDailyLimit(editingEmail.daily_limit ?? 0);
      setProviderId(editingEmail.provider_id ?? "");
    } else if (open) {
      setEmailAddress("");
      setDisplayName("");
      setProvider("manual");
      setPlatform("none");
      setDailyLimit(0);
      setProviderId("");
    }
  }, [open, editingEmail]);

  const isValid =
    emailAddress.trim().length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress.trim());

  const handleSubmit = async () => {
    if (!isValid) return;
    setSaving(true);

    let success: boolean;
    if (editingEmail) {
      success = await onUpdate(editingEmail.id, {
        email_address: emailAddress,
        display_name: displayName,
        provider,
        platform,
        daily_limit: dailyLimit,
        provider_id: providerId.trim() || null,
      });
    } else {
      const result = await onSave({
        email_address: emailAddress,
        display_name: displayName,
        provider,
        platform,
        daily_limit: dailyLimit,
        provider_id: providerId.trim() || undefined,
      });
      success = !!result;
    }

    setSaving(false);
    if (success) {
      onOpenChange(false);
    }
  };

  const isEditing = !!editingEmail;
  const showProviderId = provider !== "manual";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-6">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit sender email" : "Add sender email"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Changes apply to the next emails it sends."
              : "You can pick it as the sender when you send to leads."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sender-email-address">Email address</Label>
              <Input
                id="sender-email-address"
                type="email"
                placeholder="you@company.com"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sender-display-name">Display name</Label>
              <Input
                id="sender-display-name"
                placeholder="Alex Morgan"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sender-provider">Provider</Label>
              <Select value={provider} onValueChange={(v) => setProvider(v as SenderEmailProvider)}>
                <SelectTrigger id="sender-provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDER_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="flex items-center gap-2">
                        <PlatformIndicator platform={opt.value} size="md" iconOnly />
                        <span>{opt.label}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sender-platform">Sends with</Label>
              <Select value={platform} onValueChange={(v) => setPlatform(v as SenderEmailPlatform)}>
                <SelectTrigger id="sender-platform">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORM_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="flex items-center gap-2">
                        <PlatformIndicator platform={opt.value} size="md" iconOnly />
                        <span>{opt.label}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sender-daily-limit">Daily send limit</Label>
              <Input
                id="sender-daily-limit"
                type="number"
                min={0}
                placeholder="0 = unlimited"
                value={dailyLimit || ""}
                onChange={(e) => setDailyLimit(parseInt(e.target.value) || 0)}
              />
            </div>

            {showProviderId && (
              <div className="space-y-2">
                <Label htmlFor="sender-provider-id">Provider ID</Label>
                <Input
                  id="sender-provider-id"
                  placeholder="Domain ID or API identifier"
                  value={providerId}
                  onChange={(e) => setProviderId(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Save" : "Add email"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
