"use client";

import { useEffect } from "react";
import { Control, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LinkedInMessage } from "@/types";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { formatDateOnly } from "@/lib/formatDate";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/phone/ui/dialog";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import { Textarea } from "@/components/phone/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/phone/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/phone/ui/form";
import { ExternalLink, Loader2 } from "lucide-react";
import { personName } from "@/components/phone/linkedin-table/LinkedInList";
import { ChatMessageList, ChatMessage } from "@/components/phone/shared/ChatMessageList";
import { ErrorMessage } from "@/components/phone/shared/ErrorMessage";
import { MetricStrip } from "@/components/phone/shared/MetricStrip";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { linkedInStatus, temperature } from "@/lib/statusTone";
import Image from "next/image";

interface LinkedInDetailModalProps {
  message: LinkedInMessage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
  onDelete: (message: LinkedInMessage) => void;
}

const editSchema = z.object({
  lead_classification: z.enum(["hot", "warm", "cold"]),
  notes: z.string().optional(),
  headline: z.string().optional(),
  current_position: z.string().optional(),
  current_company: z.string().optional(),
  location: z.string().optional(),
});

type EditFormValues = z.infer<typeof editSchema>;

function getDefaults(msg: LinkedInMessage | null): EditFormValues {
  return {
    lead_classification: (msg?.lead_classification as "hot" | "warm" | "cold") || "cold",
    notes: msg?.notes || "",
    headline: msg?.headline || "",
    current_position: msg?.current_position || "",
    current_company: msg?.current_company || "",
    location: msg?.location || "",
  };
}

function buildChatMessages(msg: LinkedInMessage): ChatMessage[] {
  const messages: ChatMessage[] = [];

  if (msg.message_sent) {
    const status = msg.replied_at
      ? "replied"
      : msg.read_at
        ? "read"
        : msg.delivered_at
          ? "delivered"
          : "sent";

    messages.push({
      id: `${msg.id}-sent`,
      content: msg.message_sent,
      timestamp: msg.sent_at,
      direction: "sent",
      status,
    });
  }

  if (msg.response_content) {
    messages.push({
      id: `${msg.id}-response`,
      content: msg.response_content,
      timestamp: msg.replied_at,
      direction: "received",
    });
  }

  return messages;
}

export function LinkedInDetailModal({
  message,
  open,
  onOpenChange,
  onUpdate,
  onDelete,
}: LinkedInDetailModalProps) {
  const form = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: getDefaults(message),
  });

  useEffect(() => {
    if (message) {
      form.reset(getDefaults(message));
    }
  }, [message, form]);

  if (!message) return null;

  const name = personName(message);
  const role = [message.current_position, message.current_company].filter(Boolean).join(", ");

  const onSubmit = async (values: EditFormValues) => {
    if (!requireAccount()) return;
    try {
      const { error: updateError } = await supabase
        .from("linkedin_messages")
        .update({
          lead_classification: values.lead_classification,
          notes: values.notes || null,
          headline: values.headline || null,
          current_position: values.current_position || null,
          current_company: values.current_company || null,
          location: values.location || null,
        })
        .eq("id", message.id);

      if (updateError) throw updateError;

      onUpdate();
      onOpenChange(false);
    } catch (err) {
      form.setError("root", {
        message: err instanceof Error ? err.message : "Failed to save changes",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-w-2xl flex-col overflow-hidden max-sm:h-[92dvh] sm:max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {message.profile_picture_url && (
              <Image
                src={message.profile_picture_url}
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
            )}
            <div className="min-w-0">
              <DialogTitle className="text-2xl font-bold">{name}</DialogTitle>
              <DialogDescription>{role || message.headline || "No position"}</DialogDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
            <StatusDot {...linkedInStatus(message.status)} />
            <StatusDot {...temperature(message.lead_classification)} />
            {message.campaign_name && <span>{message.campaign_name}</span>}
            <span>Added {formatDateOnly(message.created_at)}</span>
          </div>
        </DialogHeader>

        {form.formState.errors.root && (
          <ErrorMessage message={form.formState.errors.root.message ?? "Failed to save changes"} />
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <Tabs defaultValue="message" className="flex flex-1 flex-col overflow-hidden">
              <TabsList className="flex w-full shrink-0 [&>button]:flex-1">
                <TabsTrigger value="message">Conversation</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="profile">Profile</TabsTrigger>
              </TabsList>

              <div className="-mx-1 mt-4 flex-1 overflow-y-auto px-1 pb-1">
                <TabsContent value="message" className="mt-0">
                  <ChatMessageList
                    messages={buildChatMessages(message)}
                    emptyMessage="No messages yet"
                    className="h-auto min-h-40 border-0 bg-transparent"
                  />
                </TabsContent>

                <TabsContent value="details" className="mt-0 space-y-4">
                  <FormField
                    control={form.control}
                    name="lead_classification"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={LABEL_CLASS}>Interest</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="hot">Hot</SelectItem>
                            <SelectItem value="warm">Warm</SelectItem>
                            <SelectItem value="cold">Cold</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField control={form.control} name="current_company" label="Company" />
                    <TextField control={form.control} name="current_position" label="Position" />
                  </div>
                  <TextField control={form.control} name="headline" label="Headline" />
                  <TextField control={form.control} name="location" label="Location" />
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={LABEL_CLASS}>Notes</FormLabel>
                        <FormControl>
                          <Textarea className="min-h-24 resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>

                <TabsContent value="profile" className="mt-0 space-y-5">
                  <MetricStrip
                    metrics={[
                      { label: "Followers", value: (message.follower_count ?? 0).toLocaleString() },
                      {
                        label: "Connections",
                        value: (message.connections_count ?? 0).toLocaleString(),
                      },
                      { label: "Lead score", value: `${message.lead_quality_score || 0}/100` },
                      { label: "Premium", value: message.is_premium ? "Yes" : "No" },
                    ]}
                  />

                  {message.profile_summary && (
                    <div className="space-y-1">
                      <p className={LABEL_CLASS}>Summary</p>
                      <p className="whitespace-pre-wrap text-sm">{message.profile_summary}</p>
                    </div>
                  )}

                  {message.top_skills?.length > 0 && (
                    <div className="space-y-1">
                      <p className={LABEL_CLASS}>Top skills</p>
                      <p className="text-sm">{message.top_skills.join(", ")}</p>
                    </div>
                  )}

                  {message.linkedin_url && (
                    <a
                      href={message.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-1.5 text-sm font-medium text-link hover:underline"
                    >
                      Open on LinkedIn
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </TabsContent>
              </div>

              <div className="mt-4 flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onDelete(message)}
                  disabled={form.formState.isSubmitting}
                  className="text-danger"
                >
                  Delete
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting} className="flex-1">
                  {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save
                </Button>
              </div>
            </Tabs>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

const LABEL_CLASS = "text-[13px] text-muted-foreground";

interface TextFieldProps {
  control: Control<EditFormValues>;
  name: "current_company" | "current_position" | "headline" | "location";
  label: string;
}

function TextField({ control, name, label }: TextFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className={LABEL_CLASS}>{label}</FormLabel>
          <FormControl>
            <Input {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
