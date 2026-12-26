"use client";

import { CampaignResults } from "@/components/campaigns/CampaignResults";
import { WarmupTab } from "@/components/campaigns/WarmupTab";
import { AppLayout } from "@/components/AppLayout";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLeads } from "@/hooks/useLeads";

export default function CampaignsPage() {
  const { emails, loading, error, refetch } = useLeads();

  return (
    <AppLayout>
      <Page>
        <PageHeader title="Campaigns" />

        {error && <ErrorMessage message={error} />}

        <Tabs defaultValue="results">
          <TabsList className="w-full sm:w-auto [&>button]:flex-1">
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="warmup">Warm-up</TabsTrigger>
          </TabsList>

          <TabsContent value="results" className="mt-6 lg:mt-8">
            {/* A refresh keeps the list, and with it the search and the filters. */}
            {loading && emails.length === 0 ? (
              <RowsSkeleton />
            ) : (
              <CampaignResults emails={emails} onRefresh={refetch} />
            )}
          </TabsContent>

          <TabsContent value="warmup" className="mt-6 lg:mt-8">
            <WarmupTab />
          </TabsContent>
        </Tabs>
      </Page>
    </AppLayout>
  );
}
