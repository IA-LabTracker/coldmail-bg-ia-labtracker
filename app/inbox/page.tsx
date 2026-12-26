"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Inbox as InboxIcon } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { EmailDetailModal } from "@/components/dashboard/EmailDetailModal";
import { Conversation } from "@/components/inbox/Conversation";
import { ReplyList } from "@/components/inbox/ReplyList";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { FilterChips } from "@/components/shared/FilterChips";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useReplies } from "@/hooks/useReplies";
import { useSenderEmails } from "@/hooks/useSenderEmails";
import { INTENT_LABELS, INTENT_ORDER, ReplyIntent } from "@/lib/replyClassifier";
import { Email } from "@/types";

type InboxFilter = "all" | "archived" | ReplyIntent;

const FILTERS: { value: InboxFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...INTENT_ORDER.map((intent) => ({ value: intent, label: INTENT_LABELS[intent] })),
  { value: "archived", label: "Archived" },
];

function isFilter(value: string | null): value is InboxFilter {
  return FILTERS.some((filter) => filter.value === value);
}

export default function InboxPage() {
  return (
    <Suspense>
      <Inbox />
    </Suspense>
  );
}

/**
 * The open conversation and the filter are in the address (`?reply=<id>&show=<filter>`), so
 * the phone's back button closes a conversation and Home can link to one.
 */
function Inbox() {
  const router = useRouter();
  const params = useSearchParams();
  const isDesktop = useIsDesktop();
  const { senderEmails } = useSenderEmails();
  const { replies, loading, error, refetch, setArchived, markDeal } = useReplies();
  const [lead, setLead] = useState<Email | null>(null);
  const [leadOpen, setLeadOpen] = useState(false);

  const show = params.get("show");
  const filter = isFilter(show) ? show : "all";

  const counts = useMemo(() => {
    const result: Partial<Record<InboxFilter, number>> = {};
    for (const { intent, isArchived } of replies) {
      const keys: InboxFilter[] = isArchived ? ["archived"] : ["all", intent];
      for (const key of keys) result[key] = (result[key] ?? 0) + 1;
    }
    return result;
  }, [replies]);

  const visible = useMemo(
    () =>
      replies.filter(({ intent, isArchived }) => {
        if (filter === "archived") return isArchived;
        return !isArchived && (filter === "all" || intent === filter);
      }),
    [replies, filter],
  );

  const chosen = visible.find((reply) => reply.email.id === params.get("reply"));
  // Beside the list there is always room for a conversation, so the first one is open.
  const selected = chosen ?? (isDesktop ? visible[0] : undefined);

  const hrefFor = (nextFilter: InboxFilter, replyId?: string) => {
    const query = new URLSearchParams();
    if (nextFilter !== "all") query.set("show", nextFilter);
    if (replyId) query.set("reply", replyId);
    return query.size > 0 ? `/inbox?${query}` : "/inbox";
  };

  // Whether going back in history closes the conversation, or leaves the inbox.
  const openedFromList = useRef(false);

  const openReply = (id: string) => {
    const href = hrefFor(filter, id);
    if (isDesktop) {
      router.replace(href, { scroll: false });
      return;
    }
    openedFromList.current = true;
    router.push(href, { scroll: false });
  };
  const closeReply = () => {
    if (openedFromList.current) router.back();
    else router.replace(hrefFor(filter), { scroll: false });
    openedFromList.current = false;
  };

  const handleSetArchived = async (email: Email, archived: boolean) => {
    if (await setArchived(email, archived)) closeReply();
  };

  // Kept while the phone's conversation slides away, or it would do so empty.
  const lastShown = useRef(selected);
  if (selected) lastShown.current = selected;
  const shown = isDesktop ? selected : lastShown.current;

  const conversation = shown && (
    <Conversation
      key={shown.email.id}
      reply={shown}
      onBack={isDesktop ? undefined : closeReply}
      onOpenLead={(email) => {
        setLead(email);
        setLeadOpen(true);
      }}
      onSetArchived={handleSetArchived}
      onMarkDeal={markDeal}
    />
  );

  return (
    <AppLayout>
      <div className="lg:grid lg:h-full lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]">
        <section
          aria-label="Replies"
          className="space-y-4 px-5 pb-10 pt-2 lg:overflow-y-auto lg:border-r lg:border-border lg:px-0 lg:pb-0 lg:pt-7"
        >
          <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.03em] lg:px-6 lg:text-[1.75rem]">
            Inbox
          </h1>
          <FilterChips
            label="Kind of reply"
            className="lg:px-6"
            options={FILTERS.filter(
              ({ value }) => value === "all" || value === filter || counts[value],
            ).map((option) => ({ ...option, count: counts[option.value] ?? 0 }))}
            value={filter}
            onChange={(next) => router.replace(hrefFor(next), { scroll: false })}
          />

          {error && (
            <div className="lg:px-6">
              <ErrorMessage message={error} />
            </div>
          )}

          {loading ? (
            <div className="lg:px-6">
              <RowsSkeleton />
            </div>
          ) : visible.length === 0 ? (
            <EmptyTable
              icon={InboxIcon}
              title={filter === "all" ? "No replies yet" : "Nothing here"}
              description={
                filter === "all"
                  ? "When a lead answers a campaign, the reply shows up here."
                  : "Pick another kind of reply above."
              }
            />
          ) : (
            <ReplyList
              replies={visible}
              selectedId={selected?.email.id}
              onSelect={openReply}
            />
          )}
        </section>

        <section aria-label="Conversation" className="hidden min-w-0 lg:block lg:overflow-y-auto">
          {isDesktop && !loading && conversation}
        </section>
      </div>

      {!isDesktop && (
        <Sheet open={!!selected} onOpenChange={(open) => !open && closeReply()}>
          <SheetContent
            side="right"
            aria-describedby={undefined}
            className="w-full max-w-none bg-background p-0 sm:max-w-none [&>button]:hidden"
          >
            <SheetTitle className="sr-only">Conversation</SheetTitle>
            {conversation}
          </SheetContent>
        </Sheet>
      )}

      <EmailDetailModal
        email={lead}
        senderEmails={senderEmails}
        open={leadOpen}
        onOpenChange={setLeadOpen}
        onUpdate={refetch}
      />
    </AppLayout>
  );
}
