"use client";

import { UseFormReturn } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export interface SearchFormValues {
  region: string;
  industry: string;
  keywords: string;
  campaignName: string;
}

export type SubmitStatus = "idle" | "running" | "completed" | "error";

interface SearchFormProps {
  form: UseFormReturn<SearchFormValues>;
  onSubmit: (values: SearchFormValues) => void;
  status: SubmitStatus;
  /** What happened, once the search was started or failed to. */
  message: string;
  disabled: boolean;
}

const FIELDS: { name: "region" | "industry" | "campaignName"; label: string; example: string }[] = [
  { name: "region", label: "Where are they?", example: "Austin, Texas" },
  { name: "industry", label: "What do they do?", example: "Dental clinics" },
  { name: "campaignName", label: "Save them to the campaign", example: "Dental clinics in Austin" },
];

export function SearchForm({ form, onSubmit, status, message, disabled }: SearchFormProps) {
  const isRunning = status === "running";
  const [region, industry, campaign] = FIELDS;

  const renderField = ({ name, label, example }: (typeof FIELDS)[number]) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-base">{label}</FormLabel>
          <FormControl>
            <Input placeholder={example} className="lg:h-11 lg:text-base" {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 rounded-2xl bg-card p-5 lg:rounded-none lg:bg-transparent lg:p-0"
      >
        {renderField(region)}
        {renderField(industry)}
        <FormField
          control={form.control}
          name="keywords"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base">Words that describe them</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="implants, family dentist, orthodontics"
                  className="min-h-24 resize-none lg:text-base"
                  {...field}
                />
              </FormControl>
              <p className="text-[13px] text-muted-foreground">Separate them with commas.</p>
              <FormMessage />
            </FormItem>
          )}
        />
        {renderField(campaign)}

        <Button
          type="submit"
          size="lg"
          disabled={isRunning || disabled}
          className="w-full sm:w-auto"
        >
          {isRunning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isRunning ? "Starting the search" : "Find leads"}
        </Button>

        {status === "error" && <ErrorMessage message={message} />}
        <p role="status" className="text-sm font-medium empty:hidden">
          {status === "completed" && message}
        </p>
      </form>
    </Form>
  );
}
