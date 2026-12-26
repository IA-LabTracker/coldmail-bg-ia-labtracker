"use client";

import Link from "next/link";
import { Panel, Section } from "@/components/shared/Page";
import { Reply } from "@/hooks/useReplies";
import { carryDemoTo } from "@/lib/guest/store";
import { formatReplyDay } from "@/lib/replyDate";

const SHOWN = 3;

export function InterestedReplies({ replies }: { replies: Reply[] }) {
  return (
    <Section title="Latest interested replies">
      <Panel>
        {replies.slice(0, SHOWN).map(({ email }) => (
          <Link
            key={email.id}
            href={`/inbox?show=positive&reply=${email.id}`}
            onClick={() => carryDemoTo("inbox")}
            className="group block space-y-0.5 py-3.5 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring max-lg:active:opacity-60"
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate">
                <span className="text-base font-semibold group-hover:lg:text-link lg:text-[15px]">
                  {email.lead_name || email.company}
                </span>
                {email.lead_name && (
                  <span className="ml-2 text-sm text-muted-foreground">{email.company}</span>
                )}
              </span>
              <span className="shrink-0 text-[13px] text-muted-foreground">
                {formatReplyDay(email)}
              </span>
            </span>
            <span className="block truncate text-[15px] text-muted-foreground lg:text-sm">
              {email.reply_we_got}
            </span>
          </Link>
        ))}
        {replies.length > 0 && (
          <Link
            href="/inbox?show=positive"
            onClick={() => carryDemoTo("inbox")}
            className="flex h-[3.25rem] items-center font-semibold text-link active:opacity-60 lg:hidden"
          >
            Answer all {replies.length}
          </Link>
        )}
        {replies.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground lg:text-left">
            When a lead says yes, the reply shows up here first.
          </p>
        )}
      </Panel>
    </Section>
  );
}
