"use client";

import { Check, Loader2 } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { ConnectionStep } from "@/components/linkedin/ConnectionStep";
import { WebhooksSection } from "@/components/settings/WebhooksSection";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useSettings } from "@/hooks/useSettings";

export default function SettingsPage() {
  const { loading, feedback, form, linkedinAccountId, setLinkedinAccountId, onSubmit } =
    useSettings();
  const isSaving = form.formState.isSubmitting;

  return (
    <AppLayout>
      <Page className="max-w-2xl">
        <PageHeader
          title="Settings"
          actions={
            <>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"
              >
                {feedback?.type === "success" && (
                  <>
                    <Check className="h-4 w-4 text-good" />
                    Saved
                  </>
                )}
              </span>
              <Button type="submit" form="settings-form" disabled={loading || isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </>
          }
        />

        {feedback?.type === "error" && <ErrorMessage message={feedback.text} />}

        {loading ? (
          <RowsSkeleton rows={3} />
        ) : (
          <Form {...form}>
            <form
              id="settings-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-8 lg:space-y-12"
            >
              <WebhooksSection control={form.control} />
              <ConnectionStep
                accountId={linkedinAccountId}
                onAccountIdChange={setLinkedinAccountId}
              />
            </form>
          </Form>
        )}
      </Page>
    </AppLayout>
  );
}
