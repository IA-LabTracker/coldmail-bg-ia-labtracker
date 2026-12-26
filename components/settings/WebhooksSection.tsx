import { Control } from "react-hook-form";
import { Section } from "@/components/shared/Page";
import { Input } from "@/components/ui/input";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SettingsFormValues } from "@/hooks/useSettings";

const WEBHOOKS: { name: keyof SettingsFormValues; label: string; description: string }[] = [
  {
    name: "webhookUrl",
    label: "Lead search",
    description: "Called when you start a search in Find leads.",
  },
  {
    name: "linkedinWebhookUrl",
    label: "LinkedIn campaigns",
    description: "Called when a LinkedIn campaign starts.",
  },
];

export function WebhooksSection({ control }: { control: Control<SettingsFormValues> }) {
  return (
    <Section title="Webhooks">
      <div className="space-y-5 rounded-2xl bg-card p-5 lg:rounded-none lg:bg-transparent lg:p-0">
        {WEBHOOKS.map(({ name, label, description }) => (
          <FormField
            key={name}
            control={control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <Input
                    type="url"
                    placeholder="https://n8n.example.com/webhook/leads"
                    {...field}
                  />
                </FormControl>
                <FormDescription className="text-[13px]">{description}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
      </div>
    </Section>
  );
}
