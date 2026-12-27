export const APP_URL = "http://localhost:3100";

/** Never answers: the tests that need it answer in its place. See `account.spec.ts`. */
export const SUPABASE_URL = "https://supabase.invalid";

export const APP_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
  NEXT_PUBLIC_APP_URL: APP_URL,
  NEXT_PUBLIC_WEBHOOK_N8N: "https://n8n.invalid/webhook",
  // Without these, some routes stop before they check who is asking.
  SUPABASE_SERVICE_ROLE_KEY: "test-service-key",
  ZAPMAIL_API_KEY: "test-zapmail-key",
};
