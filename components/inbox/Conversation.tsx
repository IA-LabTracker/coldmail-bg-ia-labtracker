"use client";

import { ChevronLeft } from "lucide-react";
import { StatusDot } from "@/components/shared/StatusDot";
import { Button } from "@/components/ui/button";
import { Reply } from "@/hooks/useReplies";
import { formatDateOnly } from "@/lib/formatDate";
import { INTENT_LABELS } from "@/lib/replyClassifier";
import { formatReplyDay } from "@/lib/replyDate";
import { INTENT_TONE } from "@/lib/statusTone";
import { Email } from "@/types";

interface ConversationProps {
  reply: Reply;
  /** Given on phones, where the conversation covers the list. */
  onBack?: () => void;
  onOpenLead: (email: Email) => void;
  onSetArchived: (email: Email, archived: boolean) => void;
  onMarkDeal: (email: Email, status: "won" | "lost") => void;
}

const formatValue = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export function Conversation({
  reply: { email, intent, isArchived },
  onBack,
  onOpenLead,
  onSetArchived,
  onMarkDeal,
}: ConversationProps) {
  const name = email.lead_name || email.company;
  const about = [email.lead_category, email.lead_name && email.company].filter(Boolean).join(", ");
  const isWon = email.deal_status === "won";
  const isLost = email.deal_status === "lost";

  const quietActions = (
    <>
      <Button variant="ghost" className="px-3 text-link" onClick={() => onOpenLead(email)}>
        Open lead
      </Button>
      <Button
        variant="ghost"
        className="px-3 text-link"
        onClick={() => onSetArchived(email, !isArchived)}
      >
        {isArchived ? "Move to inbox" : "Archive"}
      </Button>
    </>
  );

  const dealActions = (
    <>
      <Button
        variant="outline"
        className="max-lg:h-12"
        disabled={isLost}
        onClick={() => onMarkDeal(email, "lost")}
      >
        {isLost ? "Lost" : "Close as lost"}
      </Button>
      <Button className="max-lg:h-12" disabled={isWon} onClick={() => onMarkDeal(email, "won")}>
        {isWon ? "Won" : "Close as won"}
      </Button>
    </>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 px-2 pt-[max(0.5rem,env(safe-area-inset-top))] lg:justify-end lg:px-10 lg:pt-7">
        {onBack && (
          <Button variant="ghost" size="icon" aria-label="Back to the inbox" onClick={onBack}>
            <ChevronLeft className="h-6 w-6 text-link" />
          </Button>
        )}
        <div className="flex items-center gap-1 lg:gap-2">
          {quietActions}
          <div className="flex gap-2 max-lg:hidden">{dealActions}</div>
        </div>
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto px-5 pb-8 pt-2 lg:px-10 lg:pt-6">
        <div className="space-y-1.5">
          <h2 className="break-words text-[1.75rem] font-bold leading-tight tracking-[-0.03em] lg:text-3xl">
            {name}
          </h2>
          {about && <p className="text-muted-foreground">{about}</p>}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
            <StatusDot tone={INTENT_TONE[intent]} label={INTENT_LABELS[intent]} />
            {email.campaign_name && <span>{email.campaign_name}</span>}
            {email.deal_status && (
              <span>
                Deal {email.deal_status}
                {email.deal_value ? `, ${formatValue(Number(email.deal_value))}` : ""}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {email.date_sent && (
            <p className="text-[13px] text-muted-foreground">
              You emailed on {formatDateOnly(email.date_sent)}
            </p>
          )}
          <div className="space-y-1.5">
            <p className="w-fit max-w-[60ch] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-card px-4 py-3 text-base leading-relaxed lg:bg-muted">
              {email.reply_we_got}
            </p>
            <p className="text-[13px] text-muted-foreground">{formatReplyDay(email)}</p>
          </div>
          {email.our_last_reply && (
            <div className="ml-auto w-fit max-w-[60ch] space-y-1.5">
              <p className="whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-highlight px-4 py-3 text-base leading-relaxed">
                {email.our_last_reply}
              </p>
              <p className="text-right text-[13px] text-muted-foreground">Your reply</p>
            </div>
          )}
        </div>

        <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Email</dt>
          <dd className="break-all">
            <a href={`mailto:${email.email}`} className="text-link hover:underline">
              {email.email}
            </a>
          </dd>
          {email.phone && (
            <>
              <dt className="text-muted-foreground">Phone</dt>
              <dd>
                <a
                  href={`tel:${email.phone.replace(/[^+\d]/g, "")}`}
                  className="text-link hover:underline"
                >
                  {email.phone}
                </a>
              </dd>
            </>
          )}
        </dl>
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-2.5 border-t border-border bg-card px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
        {dealActions}
      </div>
    </div>
  );
}
