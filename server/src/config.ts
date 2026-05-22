import "dotenv/config";
import type { ServerConfig } from "./types.js";

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}\n` +
        `Copy server/.env.example to server/.env and fill in your values.`
    );
  }
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

function optionalInt(key: string, fallback: number): number {
  const raw = process.env[key];
  if (!raw) return fallback;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) ? fallback : parsed;
}

export function loadConfig(): ServerConfig {
  return {
    githubToken: required("GITHUB_TOKEN"),
    committerName: optional("GITHUB_COMMITTER_NAME", "PlutoGIT Bot"),
    committerEmail: optional("GITHUB_COMMITTER_EMAIL", "plutogit@noreply.github.com"),
    port: optionalInt("PORT", 3001),
    host: optional("HOST", "0.0.0.0"),
    apiSecret: optional("API_SECRET", "dev_secret_change_in_production"),
    corsOrigin: optional("CORS_ORIGIN", "http://localhost:3000"),
    logLevel: optional("LOG_LEVEL", "info"),
    rateLimitMax: optionalInt("RATE_LIMIT_MAX", 100),
    rateLimitWindowMs: optionalInt("RATE_LIMIT_WINDOW_MS", 60_000),
  };
}

let _config: ServerConfig | null = null;

/** Returns the cached config, loading it on first call. */
export function getConfig(): ServerConfig {
  if (!_config) _config = loadConfig();
  return _config;
}
