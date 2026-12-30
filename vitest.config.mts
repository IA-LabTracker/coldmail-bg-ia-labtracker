import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname) } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "jsdom",
    env: {
      // Users are in Brazil, CI runs in UTC.
      TZ: "America/Sao_Paulo",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "dummy-anon-key",
    },
    coverage: {
      provider: "v8",
      // The rules. The browser tests cover the screens.
      include: [
        "lib/{dispatch,importLeads,importParser,landingPath,leadFilters,leadStats,outreachStats}.ts",
        "lib/{recipients,replyClassifier,resolveTemplate,scheduleDates,scheduleLogic,scheduleText}.ts",
        "lib/{validateWebhookUrl,warmupRecommendations}.ts",
        "lib/guest/{client,store}.ts",
      ],
      reporter: ["text", "html"],
      thresholds: { lines: 85, functions: 80, branches: 80 },
    },
  },
});
