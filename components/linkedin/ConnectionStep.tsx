"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Panel, Section } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { StatusDot } from "@/components/shared/StatusDot";
import { Status } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

interface LinkedInAccount {
  id: string;
  account_id: string;
  display_name: string;
  provider: string;
  status: string; // OK, STOPPED, ERROR, CREDENTIALS, CONNECTING, etc.
  linkedin_username?: string;
  connected_at: string;
  is_active: boolean;
}

interface ConnectionStepProps {
  accountId: string | null;
  onAccountIdChange: (id: string | null) => void;
}

const CONNECTION_STATUS: Record<string, Status> = {
  OK: { label: "Running", tone: "good" },
  CONNECTING: { label: "Connecting", tone: "warn" },
  STOPPED: { label: "Stopped", tone: "idle" },
  ERROR: { label: "Error", tone: "bad" },
  CREDENTIALS: { label: "Sign in to LinkedIn again", tone: "bad" },
  PERMISSIONS: { label: "Missing permissions", tone: "bad" },
};

export function ConnectionStep({ accountId, onAccountIdChange }: ConnectionStepProps) {
  const { user, isGuest } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accounts, setAccounts] = useState<LinkedInAccount[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [removeTarget, setRemoveTarget] = useState<LinkedInAccount | null>(null);

  const fetchAccounts = useCallback(async () => {
    if (!user) return;

    setLoadingAccounts(true);
    try {
      if (isGuest) {
        const { data } = await supabase.from("linkedin_accounts").select("*");
        const demoAccounts: LinkedInAccount[] = data ?? [];
        setAccounts(demoAccounts);
        if (!accountId && demoAccounts.length > 0) onAccountIdChange(demoAccounts[0].account_id);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) return;

      const res = await fetch("/api/linkedin-accounts", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (res.ok) {
        const data = await res.json();
        const accs: LinkedInAccount[] = data.accounts || [];
        setAccounts(accs);

        // Auto-select the latest active account if none selected
        if (!accountId && accs.length > 0) {
          const connected = accs.find((a) => a.is_active);
          if (connected) {
            onAccountIdChange(connected.account_id);
          }
        }
      }
    } catch {
      // Silently fail
    } finally {
      setLoadingAccounts(false);
    }
  }, [user, isGuest, accountId, onAccountIdChange]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleConnect = async () => {
    if (!requireAccount()) return;
    setLoading(true);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const response = await fetch("/api/unipile-auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token && { Authorization: `Bearer ${session.access_token}` }),
        },
        body: JSON.stringify({
          success_redirect_url: `${window.location.origin}/settings?connected=true`,
          failure_redirect_url: `${window.location.origin}/settings?connected=false`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create auth link");
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No OAuth URL returned from server");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect LinkedIn");
      setLoading(false);
    }
  };

  const handleDisconnect = async (targetAccountId: string) => {
    if (!user || !requireAccount()) return;

    setLoading(true);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("No session");
      }

      const res = await fetch("/api/linkedin-accounts", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ account_id: targetAccountId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to remove account");
      }

      // Remove from local state
      setAccounts((prev) => prev.filter((a) => a.account_id !== targetAccountId));

      // Clear selection if this was the active account
      if (accountId === targetAccountId) {
        onAccountIdChange(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to disconnect");
    } finally {
      setLoading(false);
    }
  };

  const activeAccounts = accounts.filter((a) => a.is_active);

  const confirmRemove = async () => {
    if (!removeTarget) return;
    await handleDisconnect(removeTarget.account_id);
    setRemoveTarget(null);
  };

  return (
    <Section title="LinkedIn account">
      {error && <ErrorMessage message={error} />}

      {loadingAccounts ? (
        <RowsSkeleton rows={1} />
      ) : activeAccounts.length === 0 ? (
        <p className="rounded-2xl bg-card p-5 text-sm text-muted-foreground lg:rounded-none lg:bg-transparent lg:p-0">
          Connect your LinkedIn account to send LinkedIn campaigns.
        </p>
      ) : (
        <Panel>
          {activeAccounts.map((account) => {
            const status = CONNECTION_STATUS[account.status] ?? {
              label: account.status,
              tone: "idle" as const,
            };
            const isSelected = account.account_id === accountId;

            return (
              <div key={account.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold lg:text-sm">
                    {account.display_name || "LinkedIn"}
                  </p>
                  <p className="truncate text-[13px] text-muted-foreground">
                    {account.linkedin_username
                      ? `@${account.linkedin_username}`
                      : `ID ${account.account_id.substring(0, 16)}`}
                  </p>
                  <StatusDot {...status} />
                </div>
                {isSelected ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0 text-danger"
                    disabled={loading}
                    onClick={() => setRemoveTarget(account)}
                  >
                    Remove
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={() => onAccountIdChange(account.account_id)}
                  >
                    Use this one
                  </Button>
                )}
              </div>
            );
          })}
        </Panel>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          onClick={handleConnect}
          disabled={loading}
          variant={activeAccounts.length > 0 ? "outline" : "default"}
          className="max-sm:flex-1"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {activeAccounts.length > 0 ? "Connect another account" : "Connect LinkedIn"}
        </Button>
        {accounts.length > 0 && (
          <Button
            type="button"
            onClick={fetchAccounts}
            variant="ghost"
            size="icon"
            aria-label="Check the connection again"
            disabled={loadingAccounts}
          >
            <RefreshCw className={cn("h-[18px] w-[18px]", loadingAccounts && "animate-spin")} />
          </Button>
        )}
      </div>

      <ConfirmDeleteDialog
        open={!!removeTarget}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title={`Remove ${removeTarget?.display_name || "this account"}?`}
        description="Coldmail loses access to it. You can connect it again later."
        confirmLabel="Remove"
        onConfirm={confirmRemove}
      />
    </Section>
  );
}
