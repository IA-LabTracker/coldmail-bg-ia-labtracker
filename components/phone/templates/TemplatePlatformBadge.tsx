import { Globe } from "lucide-react";
import { PlatformIndicator } from "@/components/phone/sender-emails/PlatformIndicator";
import { platformLabel } from "@/components/phone/templates/platforms";
import { cn } from "@/lib/utils";
import { EmailTemplatePlatform } from "@/types";

interface TemplatePlatformBadgeProps {
  platform: EmailTemplatePlatform;
  className?: string;
}

/** The platform's logo and its name in plain text. */
export function TemplatePlatformBadge({ platform, className }: TemplatePlatformBadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-2 text-[13px] text-muted-foreground", className)}
    >
      <TemplatePlatformIcon platform={platform} />
      {platformLabel(platform)}
    </span>
  );
}

export function TemplatePlatformIcon({ platform }: { platform: EmailTemplatePlatform }) {
  if (platform === "any") return <Globe className="h-4 w-4 shrink-0" strokeWidth={1.75} />;
  return <PlatformIndicator platform={platform} size="md" iconOnly />;
}
