"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { safeLandingPath } from "@/lib/landingPath";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [serverError, setServerError] = useState("");
  const { session, signIn, exploreAsGuest } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const message = searchParams.get("message");
  const next = searchParams.get("next");

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Also covers a session that starts in another tab or comes back after a network failure.
  useEffect(() => {
    if (session) router.replace(next ? safeLandingPath(next) : "/");
  }, [session, next, router]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError("");
    try {
      await signIn(values.email, values.password);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Failed to sign in. Please try again.");
    }
  };

  return (
    <AuthShell title="Welcome back">
      {message && (
        <p role="status" className="rounded-xl bg-highlight px-4 py-3 text-sm">
          {message}
        </p>
      )}
      {serverError && <ErrorMessage message={serverError} />}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    className="h-12 lg:h-12 lg:text-base"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    autoComplete="current-password"
                    className="h-12 lg:h-12 lg:text-base"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            className="w-full lg:h-12"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign in
          </Button>
        </form>
      </Form>

      <div className="space-y-1 text-center text-sm text-muted-foreground">
        <p>
          No account yet?{" "}
          <Link href="/signup" className="inline-block py-2 font-semibold text-link hover:underline">
            Create account
          </Link>
        </p>
        <p>
          Just looking around?{" "}
          <Link
            href="/dashboard"
            onClick={exploreAsGuest}
            className="inline-block py-2 font-semibold text-link hover:underline"
          >
            Explore without an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
