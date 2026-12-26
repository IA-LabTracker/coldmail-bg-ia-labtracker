import type { SupabaseClient } from "@supabase/supabase-js";
import { GUEST_USER_ID, isDemoOn, screenFromPath } from "@/lib/guest/store";

/**
 * In-memory stand-in for the parts of the Supabase client the screens use.
 *
 * - Reads return the demo dataset when the current screen has demo data on, or no rows.
 * - Writes always fail. Handlers should call `requireAccount()` first. This is the safety
 *   net for any that don't.
 *
 * Only the query methods the app calls today exist here. If a screen starts using another
 * one (`ilike`, `limit`...), add it to `GuestQuery` or that screen breaks for guests.
 */

export type GuestRow = Record<string, unknown>;
export type GuestTables = Record<string, GuestRow[]>;

class GuestError extends Error {
  details = "";
  hint = "";
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
    this.name = "GuestError";
  }
}

interface GuestResult {
  data: unknown;
  error: GuestError | null;
  count: number | null;
}

const EMPTY_TABLES: GuestTables = {
  // `useSettings` creates this row when it is missing, which a guest can't do.
  settings: [
    {
      id: "guest-settings",
      user_id: GUEST_USER_ID,
      webhook_url: "",
      email_template: "",
      linkedin_account_id: null,
      linkedin_webhook_url: null,
    },
  ],
};

async function loadTables(): Promise<GuestTables> {
  if (!isDemoOn(screenFromPath(window.location.pathname))) return EMPTY_TABLES;
  const { getDemoTables } = await import("@/lib/guest/demoData");
  return getDemoTables();
}

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  return a < b ? -1 : 1;
}

class GuestQuery implements PromiseLike<GuestResult> {
  private filters: ((row: GuestRow) => boolean)[] = [];
  private sorts: { column: string; ascending: boolean }[] = [];
  private window: [number, number] | null = null;
  private rowMode: "many" | "single" | "maybeSingle" = "many";
  private isWrite = false;
  private wantsCount = false;
  private headOnly = false;

  constructor(private table: string) {}

  select(_columns?: string, options?: { count?: string; head?: boolean }) {
    this.wantsCount = !!options?.count;
    this.headOnly = !!options?.head;
    return this;
  }

  insert() {
    return this.asWrite();
  }
  upsert() {
    return this.asWrite();
  }
  update() {
    return this.asWrite();
  }
  delete() {
    return this.asWrite();
  }

  eq(column: string, value: unknown) {
    return this.where((row) => row[column] === value);
  }
  in(column: string, values: unknown[]) {
    return this.where((row) => values.includes(row[column]));
  }
  gte(column: string, value: string | number) {
    return this.where((row) => row[column] != null && compare(row[column], value) >= 0);
  }
  /** Covers the two forms in use: `not(col, "is", null)` and `not(col, "eq", value)`. */
  not(column: string, _operator: "is" | "eq", value: unknown) {
    return this.where((row) => (row[column] ?? null) !== value);
  }

  /** Covers the two forms in use: `column.is.null` and `column.eq.value`. */
  or(filters: string) {
    const conditions = filters.split(",").map((filter) => {
      const [column, operator, ...value] = filter.split(".");
      return { column, value: operator === "is" ? null : value.join(".") };
    });
    return this.where((row) =>
      conditions.some(({ column, value }) => (row[column] ?? null) === value),
    );
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.sorts.push({ column, ascending: options?.ascending ?? true });
    return this;
  }
  range(from: number, to: number) {
    this.window = [from, to];
    return this;
  }
  single() {
    this.rowMode = "single";
    return this;
  }
  maybeSingle() {
    this.rowMode = "maybeSingle";
    return this;
  }

  then<A = GuestResult, B = never>(
    onFulfilled?: ((value: GuestResult) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return this.execute().then(onFulfilled, onRejected);
  }

  private asWrite() {
    this.isWrite = true;
    return this;
  }

  private where(filter: (row: GuestRow) => boolean) {
    this.filters.push(filter);
    return this;
  }

  private async execute(): Promise<GuestResult> {
    if (this.isWrite) {
      const error = new GuestError("Sign in to save changes.", "GUEST_READ_ONLY");
      return { data: null, error, count: null };
    }

    const tables = await loadTables();
    let rows = (tables[this.table] ?? []).filter((row) => this.filters.every((f) => f(row)));
    const count = this.wantsCount ? rows.length : null;

    if (this.sorts.length > 0) {
      rows.sort((a, b) => {
        for (const { column, ascending } of this.sorts) {
          const order = compare(a[column], b[column]);
          if (order !== 0) return ascending ? order : -order;
        }
        return 0;
      });
    }
    if (this.window) rows = rows.slice(this.window[0], this.window[1] + 1);

    if (this.headOnly) return { data: null, error: null, count };
    if (this.rowMode === "many") return { data: rows, error: null, count };
    if (rows.length === 0 && this.rowMode === "single") {
      return { data: null, error: new GuestError("Record not found.", "PGRST116"), count };
    }
    return { data: rows[0] ?? null, error: null, count };
  }
}

async function guestRpc(name: string): Promise<GuestResult> {
  const { emails } = await loadTables();
  if (!emails) return { data: [], error: null, count: null };
  const { runDemoRpc } = await import("@/lib/guest/demoData");
  return { data: runDemoRpc(name), error: null, count: null };
}

export const guestClient = {
  from: (table: string) => new GuestQuery(table),
  rpc: guestRpc,
} as unknown as Pick<SupabaseClient, "from" | "rpc">;
