// Minimal ambient typings for the Cloudflare Workers runtime used by Pages Functions.
// Declared locally so the project needs no extra dependency.

interface D1Meta {
  duration: number;
  changes: number;
  last_row_id: number;
  rows_read?: number;
  rows_written?: number;
}

interface D1Result<T = unknown> {
  results: T[];
  success: boolean;
  meta: D1Meta;
  error?: string;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(column?: string): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
  exec(query: string): Promise<{ count: number; duration: number }>;
}

interface Env {
  DB: D1Database;
}

interface PagesContext<E = Env> {
  request: Request;
  env: E;
  params: Record<string, string | string[]>;
  data: Record<string, unknown>;
  next: () => Promise<Response>;
  waitUntil: (promise: Promise<unknown>) => void;
}

type PagesFunction<E = Env> = (context: PagesContext<E>) => Response | Promise<Response>;
