import { AppLayout } from "@/components/phone/AppLayout";
import { Page, Panel } from "@/components/phone/shared/Page";
import { Skeleton } from "@/components/phone/ui/skeleton";

/** Placeholder for a list while it loads. */
export function RowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Panel>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-6 py-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-64" />
          </div>
          <Skeleton className="h-3.5 w-16" />
        </div>
      ))}
    </Panel>
  );
}

/** Used by the `loading.tsx` of every screen that has the menu. */
export function ScreenSkeleton() {
  return (
    <AppLayout>
      <Page>
        <Skeleton className="h-10 w-44" />
        <RowsSkeleton />
      </Page>
    </AppLayout>
  );
}
