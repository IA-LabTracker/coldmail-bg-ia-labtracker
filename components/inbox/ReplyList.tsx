"use client";

import { StatusDot } from "@/components/shared/StatusDot";
import { Reply } from "@/hooks/useReplies";
import { INTENT_LABELS } from "@/lib/replyClassifier";
import { formatReplyDay } from "@/lib/replyDate";
import { INTENT_TONE } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

interface ReplyListProps {
  replies: Reply[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}

export function ReplyList({ replies, selectedId, onSelect }: ReplyListProps) {
  return (
    <ul className="divide-y divide-border rounded-2xl bg-card px-4 lg:rounded-none lg:bg-transparent lg:px-0">
      {replies.map(({ email, intent }) => {
        const isSelected = email.id === selectedId;
        return (
          <li key={email.id}>
            <button
              type="button"
              aria-current={isSelected ? "true" : undefined}
              onClick={() => onSelect(email.id)}
              className={cn(
                "flex w-full flex-col gap-1 py-3.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring max-lg:active:opacity-60 lg:px-6",
                isSelected ? "lg:bg-highlight" : "lg:hover:bg-muted/50",
              )}
            >
              <span className="flex w-full items-baseline justify-between gap-3">
                <span className="truncate text-base font-semibold lg:text-[15px]">
                  {email.lead_name || email.company}
                </span>
                <span className="shrink-0 text-[13px] text-muted-foreground">
                  {formatReplyDay(email)}
                </span>
              </span>
              <span className="line-clamp-2 text-[15px] leading-snug lg:line-clamp-1 lg:text-sm">
                {email.reply_we_got}
              </span>
              <StatusDot
                tone={INTENT_TONE[intent]}
                label={
                  email.lead_name
                    ? `${INTENT_LABELS[intent]} · ${email.company}`
                    : INTENT_LABELS[intent]
                }
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
