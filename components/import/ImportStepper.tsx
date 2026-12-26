import { cn } from "@/lib/utils";

const STEPS = ["Upload", "Review", "Save"];

export function ImportStepper({ currentStep }: { currentStep: number }) {
  return (
    <ol className="grid grid-cols-3 gap-2">
      {STEPS.map((label, i) => (
        <li
          key={label}
          aria-current={i === currentStep ? "step" : undefined}
          className={cn(
            "border-t-[3px] pt-2 text-[13px]",
            i <= currentStep ? "border-primary" : "border-border",
            i === currentStep ? "font-semibold" : "text-muted-foreground",
          )}
        >
          {label}
        </li>
      ))}
    </ol>
  );
}
