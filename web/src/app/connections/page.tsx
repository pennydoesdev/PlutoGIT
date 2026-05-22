"use client";
import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  Key,
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  Plus,
  ExternalLink,
  Shield,
  Copy,
  Github,
  LogOut,
  RefreshCw,
} from "lucide-react";
import Image from "next/image";

interface OAuthInfo {
  login: string;
  scopes: string[];
  valid: boolean;
}

interface ExtraPAT {
  id: string;
  label: string;
  token: string;
  login?: string;
  scopes?: string[];
  status: "valid" | "invalid" | "pending" | "untested";
  addedAt: string;
}

const SCOPE_DESCRIPTIONS: Record<string, string> = {
  repo: "Full control of private repositories",
  public_repo: "Access public repositories",
  "read:org": "Read organization membership",
  "write:org": "Write organization membership",
  workflow: "Update GitHub Actions workflows",
  "user:email": "Read email addresses",
  "delete_repo": "Delete repositories",
};

// ── OAuth Status Card ─────────────────────────────────────────────────────────

function OAuthCard() {
  const { data: session } = useSession();
  const [info, setInfo] = useState<OAuthInfo | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchInfo() {
      setLoading(true);
      try {
        const res = await fetch("/api/github/verify");
        const data = (await res.json()) as { success: boolean; data?: OAuthInfo };
        if (data.success && data.data) setInfo(data.data);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    }
    fetchInfo();
  }, []);

  return (
    <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
          <Github className="w-4 h-4 text-emerald-400" />
        </div>
        <div>
          <h2 className="font-semibold text-white">GitHub OAuth Connection</h2>
          <p className="text-xs text-slate-400">Signed in via GitHub — token never stored on any server</p>
        </div>
      </div>

      {session?.user && (
        <div className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800 mb-5">
          {session.user.image && (
            <Image
              src={session.user.image}
              alt={session.user.name ?? ""}
              width={44}
              height={44}
              className="rounded-full w-11 h-11"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-white">{session.user.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              @{session.user.login}
              {session.user.email && (
                <span className="ml-2 text-slate-500">{session.user.email}</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full border border-emerald-400/20">
            <CheckCircle2 className="w-3 h-3" />
            Active
          </div>
        </div>
      )}

      {/* Scopes */}
      {loading && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Verifying token scopes…
        </div>
      )}
      {info && !loading && (
        <div>
          <p className="text-xs font-medium text-slate-400 mb-2">Token scopes</p>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {info.scopes.map((scope) => (
              <div key={scope} className="group relative">
                <span className="text-xs px-2 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700 font-mono cursor-help">
                  {scope}
                </span>
                {SCOPE_DESCRIPTIONS[scope] && (
                  <span className="absolute bottom-full left-0 mb-1.5 hidden group-hover:block text-xs bg-slate-900 text-slate-200 border border-slate-700 rounded px-2 py-1 whitespace-nowrap z-10 shadow-lg">
                    {SCOPE_DESCRIPTIONS[scope]}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            setInfo(null);
            setLoading(true);
            fetch("/api/github/verify")
              .then((r) => r.json())
              .then((d: { success: boolean; data?: OAuthInfo }) => { if (d.success && d.data) setInfo(d.data); })
              .finally(() => setLoading(false));
          }}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Re-verify
        </button>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors ml-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );
}

// ── Additional PATs (for extra accounts / orgs) ───────────────────────────────

export default function ConnectionsPage() {
  const [pats, setPats] = useState<ExtraPAT[]>([]);
  const [newToken, setNewToken] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [testing, setTesting] = useState(false);
  const [addError, setAddError] = useState("");

  async function testAndAdd() {
    if (!newToken.trim()) {
      setAddError("Please enter a GitHub Personal Access Token.");
      return;
    }
    setTesting(true);
    setAddError("");
    try {
      const res = await fetch("/api/github/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: newToken.trim() }),
      });
      const data = (await res.json()) as {
        success: boolean;
        data?: { valid: boolean; login?: string; scopes?: string[]; error?: string };
      };

      if (data.success && data.data?.valid) {
        const pat: ExtraPAT = {
          id: crypto.randomUUID(),
          label: newLabel.trim() || `${data.data.login ?? "GitHub"} Token`,
          token: newToken.trim(),
          login: data.data.login,
          scopes: data.data.scopes,
          status: "valid",
          addedAt: new Date().toISOString(),
        };
        setPats((prev) => [...prev, pat]);
        setNewToken("");
        setNewLabel("");
      } else {
        setAddError(data.data?.error ?? "Token verification failed.");
      }
    } catch {
      setAddError("Network error. Please try again.");
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-8 max-w-3xl">
      {/* OAuth primary connection */}
      <OAuthCard />

      {/* Additional PATs */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Additional Tokens
        </h3>
        <p className="text-xs text-slate-500 mb-5">
          Add extra Personal Access Tokens for secondary GitHub accounts, bot users, or
          organizations that require a separate token. These are stored in your browser session only.
        </p>

        <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-lg bg-pluto-600/20 border border-pluto-600/30 flex items-center justify-center">
              <Plus className="w-4 h-4 text-pluto-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">Add Personal Access Token</h2>
              <p className="text-xs text-slate-400">Classic or fine-grained PAT</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Label</label>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Work Bot, Org Deploy Key"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                GitHub Token
                <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 text-pluto-400 hover:text-pluto-300 inline-flex items-center gap-0.5 text-xs"
                >
                  Generate <ExternalLink className="w-3 h-3" />
                </a>
              </label>
              <input
                type="password"
                value={newToken}
                onChange={(e) => {
                  setNewToken(e.target.value);
                  setAddError("");
                }}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500 font-mono"
              />
            </div>

            {addError && (
              <div className="flex items-center gap-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                <XCircle className="w-4 h-4 flex-shrink-0" />
                {addError}
              </div>
            )}

            <button
              onClick={testAndAdd}
              disabled={testing}
              className="flex items-center gap-2 px-4 py-2.5 bg-pluto-600 hover:bg-pluto-500 disabled:opacity-60 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
              {testing ? "Verifying…" : "Test & Add Token"}
            </button>
          </div>

          {/* Scope info */}
          <div className="mt-5 p-4 bg-slate-900/50 rounded-lg border border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-400">Recommended scopes</span>
            </div>
            {["repo", "read:org"].map((scope) => (
              <div key={scope} className="flex items-start gap-2 mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <code className="text-xs text-emerald-300 font-mono">{scope}</code>
                  <span className="text-xs text-slate-500 ml-2">{SCOPE_DESCRIPTIONS[scope]}</span>
                </div>
              </div>
            ))}
            <p className="text-xs text-slate-500 mt-2">
              Fine-grained tokens: enable <strong>Contents</strong> (R/W) and <strong>Metadata</strong> (R).
            </p>
          </div>
        </div>
      </div>

      {/* PAT list */}
      {pats.length > 0 && (
        <div className="space-y-3">
          {pats.map((pat) => (
            <div key={pat.id} className="bg-[#141722] border border-slate-800 rounded-xl p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      pat.status === "valid"
                        ? "bg-emerald-400/10 border border-emerald-400/20"
                        : "bg-red-400/10 border border-red-400/20"
                    }`}
                  >
                    {pat.status === "valid" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-white text-sm">{pat.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {pat.login && <span className="text-slate-300">@{pat.login}</span>}
                      <span className="mx-2 text-slate-600">•</span>
                      <span className="font-mono">{pat.token.slice(0, 12)}•••</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(pat.token)}
                    className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:border-slate-500 transition-all"
                    title="Copy token"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setPats((prev) => prev.filter((p) => p.id !== pat.id))}
                    className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 hover:text-red-400 hover:border-red-400/30 transition-all"
                    title="Remove token"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {pat.scopes && pat.scopes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {pat.scopes.map((scope) => (
                    <span
                      key={scope}
                      className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-400 rounded border border-slate-700 font-mono"
                    >
                      {scope}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
