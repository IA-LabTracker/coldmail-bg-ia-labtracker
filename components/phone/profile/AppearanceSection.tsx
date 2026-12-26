"use client";

import { Check } from "lucide-react";
import { Section } from "@/components/phone/shared/Page";
import { cn } from "@/lib/utils";
import {
  AVATAR_COLORS,
  COVER_COLORS,
  ProfileColors,
  saveColors,
} from "@/components/profile/profileColors";

interface AppearanceSectionProps {
  colors: ProfileColors;
  onChange: (colors: ProfileColors) => void;
}

/** The header at the top of the screen shows the result. */
export function AppearanceSection({ colors, onChange }: AppearanceSectionProps) {
  const update = (patch: Partial<ProfileColors>) => {
    const next = { ...colors, ...patch };
    onChange(next);
    saveColors(next);
  };

  return (
    <Section title="Appearance" aside="Saved on this device">
      <div className="space-y-5 rounded-2xl bg-card p-4">
        <Swatches label="Cover color">
          {COVER_COLORS.map((color) => (
            <Swatch
              key={color.name}
              name={color.name}
              background={color.from}
              foreground="#ffffff"
              isSelected={colors.coverFrom === color.from && colors.coverTo === color.to}
              onSelect={() => update({ coverFrom: color.from, coverTo: color.to })}
            />
          ))}
        </Swatches>
        <Swatches label="Avatar color">
          {AVATAR_COLORS.map((color) => (
            <Swatch
              key={color.name}
              name={color.name}
              background={color.bg}
              foreground={color.text}
              isSelected={colors.avatarBg === color.bg && colors.avatarText === color.text}
              onSelect={() => update({ avatarBg: color.bg, avatarText: color.text })}
            />
          ))}
        </Swatches>
      </div>
    </Section>
  );
}

function Swatches({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="space-y-1.5">
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <div className="-mx-1 grid grid-cols-6 justify-items-center gap-y-1 sm:flex sm:flex-wrap">
        {children}
      </div>
    </div>
  );
}

interface SwatchProps {
  name: string;
  background: string;
  foreground: string;
  isSelected: boolean;
  onSelect: () => void;
}

function Swatch({ name, background, foreground, isSelected, onSelect }: SwatchProps) {
  return (
    <button
      type="button"
      title={name}
      aria-label={name}
      aria-pressed={isSelected}
      onClick={onSelect}
      className="flex h-11 w-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full",
          isSelected && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
        )}
        style={{ backgroundColor: background, color: foreground }}
      >
        {isSelected && <Check className="h-4 w-4" strokeWidth={3} />}
      </span>
    </button>
  );
}
