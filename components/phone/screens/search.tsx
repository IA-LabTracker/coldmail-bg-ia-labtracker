"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useGuest } from "@/hooks/useGuest";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { AppLayout } from "@/components/phone/AppLayout";
import { SearchForm, SearchFormValues, SubmitStatus } from "@/components/phone/search/SearchForm";
import { Page, PageHeader } from "@/components/phone/shared/Page";

const searchSchema = z.object({
  region: z.string().min(1, "Region is required"),
  industry: z.string().min(1, "Industry is required"),
  keywords: z.string().min(1, "Keywords are required"),
  campaignName: z.string().min(1, "Campaign name is required"),
});

export default function SearchPage() {
  const { user } = useAuth();
  const { isGuest, isDemo } = useGuest();
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const [message, setMessage] = useState("");
  const [webhookConfigured, setWebhookConfigured] = useState<boolean | null>(null);

  const form = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { region: "", industry: "", keywords: "", campaignName: "" },
  });

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const checkWebhook = async () => {
      const { data } = await supabase
        .from("settings")
        .select("webhook_url")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!cancelled) {
        setWebhookConfigured(!!data?.webhook_url);
      }
    };

    checkWebhook();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!isDemo) return;
    import("@/lib/guest/demoData").then(({ DEMO_SEARCH }) => form.reset(DEMO_SEARCH));
  }, [isDemo, form]);

  const onSubmit = async (values: SearchFormValues) => {
    if (!requireAccount()) return;
    setSubmitStatus("running");
    setMessage("");

    try {
      if (!user) throw new Error("Not authenticated");

      const { data: settings } = await supabase
        .from("settings")
        .select("webhook_url")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!settings?.webhook_url) {
        throw new Error("Webhook URL not configured. Please configure it in Settings.");
      }

      const keywordsArray = values.keywords.split(",").map((k) => k.trim());

      await axios.post(settings.webhook_url, {
        region: values.region,
        industry: values.industry,
        keywords: keywordsArray,
        campaign: values.campaignName,
      });

      setSubmitStatus("completed");
      setMessage(
        `Search started. New leads will show up in the campaign "${values.campaignName}".`,
      );

      setTimeout(() => {
        setSubmitStatus("idle");
        setMessage("");
        form.reset();
      }, 3000);
    } catch (error) {
      setSubmitStatus("error");
      setMessage(error instanceof Error ? error.message : "The search didn't start. Try again.");
    }
  };

  return (
    <AppLayout>
      <Page className="max-w-2xl">
        <PageHeader
          title="Search & Trigger"
          description="Describe who you want to reach. The search runs on its own and adds the people it finds to Leads."
        />
        {!isGuest && webhookConfigured === false && (
          <p className="rounded-2xl bg-highlight p-4 text-sm">
            Searching needs a webhook address.{" "}
            <Link href="/settings" className="font-semibold text-link hover:underline">
              Add it in Settings
            </Link>
          </p>
        )}
        <SearchForm
          form={form}
          onSubmit={onSubmit}
          status={submitStatus}
          message={message}
          disabled={!isGuest && webhookConfigured !== true}
        />
      </Page>
    </AppLayout>
  );
}
