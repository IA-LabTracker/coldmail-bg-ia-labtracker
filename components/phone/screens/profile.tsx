"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { AppLayout } from "@/components/phone/AppLayout";
import { AppearanceSection } from "@/components/phone/profile/AppearanceSection";
import { DetailRows } from "@/components/phone/profile/DetailRows";
import { PlanSection } from "@/components/phone/profile/PlanSection";
import { ProfileHeader } from "@/components/phone/profile/ProfileHeader";
import { ProfileColors, defaultColors, loadColors } from "@/components/profile/profileColors";
import { formatDate } from "@/components/phone/profile/utils";
import { MetricStrip } from "@/components/phone/shared/MetricStrip";
import { Page, Section } from "@/components/phone/shared/Page";
import { RowsSkeleton } from "@/components/phone/shared/ScreenSkeleton";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/phone/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";

export default function ProfilePage() {
  const { user } = useAuth();
  const { profile, subscription, stats, loading, updateProfile } = useProfile();
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [colors, setColors] = useState<ProfileColors>(defaultColors);

  useEffect(() => {
    setColors(loadColors());
  }, []);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setPhone(profile.phone ?? "");
      setCompanyName(profile.company_name ?? "");
    }
  }, [profile]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    await updateProfile({
      full_name: fullName,
      phone: phone || null,
      company_name: companyName || null,
    });
    setSaving(false);
  };

  if (loading) {
    return (
      <AppLayout>
        <Page className="max-w-3xl">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-9 w-48" />
          <RowsSkeleton rows={4} />
        </Page>
      </AppLayout>
    );
  }

  const email = user?.email ?? "";

  return (
    <AppLayout>
      <Page className="max-w-3xl space-y-9">
        <ProfileHeader
          colors={colors}
          displayName={fullName || email.split("@")[0] || "User"}
          email={email}
          companyName={companyName}
        />

        <MetricStrip
          metrics={[
            { label: "Leads", value: stats.totalLeads },
            { label: "Campaigns", value: stats.totalCampaigns },
            { label: "Replies", value: stats.totalReplied },
            { label: "Schedules", value: stats.totalSchedules },
          ]}
        />

        <Section title="Your details">
          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-card p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="fullName"
                label="Full name"
                autoComplete="name"
                value={fullName}
                onChange={setFullName}
              />
              <Field
                id="company"
                label="Company"
                autoComplete="organization"
                value={companyName}
                onChange={setCompanyName}
              />
              <Field
                id="phone"
                label="Phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={setPhone}
              />
            </div>
            <Button type="submit" disabled={saving} className="max-sm:w-full">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </form>
        </Section>

        <PlanSection subscription={subscription} />

        <Section title="Account">
          <DetailRows
            rows={[
              { label: "Email", value: email },
              { label: "Member since", value: formatDate(user?.created_at ?? null) },
              { label: "Last sign-in", value: formatDate(user?.last_sign_in_at ?? null) },
              {
                label: "User ID",
                value: <span className="break-all text-[13px]">{user?.id}</span>,
              },
            ]}
          />
        </Section>

        <AppearanceSection colors={colors} onChange={setColors} />
      </Page>
    </AppLayout>
  );
}

interface FieldProps {
  id: string;
  label: string;
  type?: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
}

function Field({ id, label, onChange, ...inputProps }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} onChange={(event) => onChange(event.target.value)} {...inputProps} />
    </div>
  );
}
