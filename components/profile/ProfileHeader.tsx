import { ProfileColors } from "./profileColors";

interface ProfileHeaderProps {
  colors: ProfileColors;
  displayName: string;
  email: string;
  companyName: string;
}

export function ProfileHeader({ colors, displayName, email, companyName }: ProfileHeaderProps) {
  const initials = displayName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header>
      <div
        className="h-20 rounded-2xl opacity-40 lg:h-24"
        style={{ backgroundColor: colors.coverFrom }}
      />
      <div className="relative -mt-9">
        <div
          className="ml-4 flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-background text-2xl font-semibold lg:border-card"
          style={{ backgroundColor: colors.avatarBg, color: colors.avatarText }}
        >
          {initials}
        </div>
        <h1 className="mt-2 break-words text-[2rem] font-bold leading-tight tracking-[-0.03em]">
          {displayName}
        </h1>
        <p className="break-words text-muted-foreground">
          {[email, companyName].filter(Boolean).join(" · ")}
        </p>
      </div>
    </header>
  );
}
