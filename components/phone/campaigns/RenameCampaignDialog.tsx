"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { NO_CAMPAIGN, inCampaign } from "@/lib/leadStats";
import { useAuth } from "@/contexts/AuthContext";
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

interface RenameCampaignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentName: string;
  onRenamed: (newName: string) => void;
}

export function RenameCampaignDialog({
  open,
  onOpenChange,
  currentName,
  onRenamed,
}: RenameCampaignDialogProps) {
  const { user } = useAuth();
  const isUnnamed = currentName === NO_CAMPAIGN;
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setName(isUnnamed ? "" : currentName);
  }, [open, currentName, isUnnamed]);

  const trimmed = name.trim();
  const canSave = !!trimmed && trimmed !== currentName && !saving;

  const handleSave = async () => {
    if (!user || !canSave || !requireAccount()) return;
    setSaving(true);

    const { error: checkError, count } = await inCampaign(
      supabase.from("emails").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      trimmed,
    );

    if (checkError) {
      toast.error(checkError.message);
      setSaving(false);
      return;
    }

    if ((count ?? 0) > 0) {
      toast.error("A campaign with that name already exists");
      setSaving(false);
      return;
    }

    const { error: updateError } = await inCampaign(
      supabase.from("emails").update({ campaign_name: trimmed }).eq("user_id", user.id),
      currentName,
    );

    if (updateError) {
      toast.error(updateError.message);
      setSaving(false);
      return;
    }

    toast.success(isUnnamed ? "Campaign named" : "Campaign renamed");
    onRenamed(trimmed);
    onOpenChange(false);
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isUnnamed ? "Name this campaign" : "Rename campaign"}</DialogTitle>
          <DialogDescription>
            {isUnnamed
              ? "These leads have no campaign yet. They all go into this one."
              : "Every lead in it moves to the new name."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="campaign-name">Name</Label>
          <Input
            id="campaign-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && canSave) {
                e.preventDefault();
                handleSave();
              }
            }}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!canSave}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isUnnamed ? "Save" : "Rename"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
