"use client";
import { useState } from "react";
import { Key, CheckCircle2, XCircle, Loader2, Trash2, Plus, ExternalLink, Shield, Copy } from "lucide-react";

interface Connection {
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
  admin: "Full admin access",
  workflow: "Update GitHub Actions workflows",
  delete_repo: "Delete repositories",
};

export default function ConnectionsPage() {
  const [connections, setConnections] = useState<Connection[]>([]);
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
      const data = (await res.json()) as { success: boolean; data?: { valid: boolean; login?: string; scopes?: string[]; error?: string } };

      if (data.success && data.data?.valid) {
        const conn: Connection = {
          id: crypto.randomUUID(),
          label: newLabel.trim() || `${data.data.login ?? "GitHub"} Token`,
          token: newToken.trim(),
          login: data.data.login,
          scopes: data.data.scopes,
          status: "valid",
          addedAt: new Date().toISOString(),
        };
        setConnections((prev) => [...prev, conn]);
        setNewToken("");
        setNewLabel("");
      } else {
        setAddError(data.data?.error ?? "Token verification failed. Check your token and try again.");
      }
    } catch {
      setAddError("Network error. Make sure the server is running.");
    } finally {
      setTesting(false);
    }
  }

  function removeConnection(id: string) {
    setConnections((prev) => prev.filter((c) => c.id !== id));
  }

  function copyToken(token: string) {
    navigator.clipboard.writeText(token).catch(() => {});
  }

  const requiredScopes = ["repo", "read:org"];

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Add Token */}
      <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-pluto-600/20 border border-pluto-600/30 flex items-center justify-center">
            <Plus className="w-4 h-4 text-pluto-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Add GitHub Token</h2>
            <p className="text-xs text-slate-400">Personal Access Token (classic or fine-grained)</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Label (optional)</label>
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="e.g. Personal, Work, Org Bot"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              GitHub Personal Access Token
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 text-pluto-400 hover:text-pluto-300 inline-flex items-center gap-0.5"
              >
                Generate token <ExternalLink className="w-3 h-3" />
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
            {testing ? "Verifying..." : "Test & Add Token"}
          </button>
        </div>

        {/* Required scopes info */}
        <div className="mt-5 p-4 bg-slate-900/50 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-medium text-slate-400">Recommended Token Scopes</span>
          </div>
          <div className="space-y-1.5">
            {requiredScopes.map((scope) => (
              <div key={scope} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <code className="text-xs text-emerald-300 font-mono">{scope}</code>
                  <span className="text-xs text-slate-500 ml-2">{SCOPE_DESCRIPTIONS[scope]}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">
            For fine-grained tokens: enable <strong>Contents</strong> (read/write) and <strong>Metadata</strong> (read).
          </p>
        </div>
      </div>

      {/* Token List */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Connected Tokens ({connections.length})
        </h3>

        {connections.length === 0 ? (
          <div className="bg-[#141722] border border-dashed border-slate-700 rounded-xl p-8 text-center">
            <Key className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No tokens added yet. Add a GitHub Personal Access Token above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {connections.map((conn) => (
              <div
                key={conn.id}
                className="bg-[#141722] border border-slate-800 rounded-xl p-5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        conn.status === "valid"
                          ? "bg-emerald-400/10 border border-emerald-400/20"
                          : "bg-red-400/10 border border-red-400/20"
                      }`}
                    >
                      {conn.status === "valid" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-white text-sm">{conn.label}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {conn.login && <span className="text-slate-300">@{conn.login}</span>}
                        <span className="mx-2 text-slate-600">•</span>
                        <span>{conn.token.slice(0, 12)}•••••••••••</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToken(conn.token)}
                      className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:border-slate-500 transition-all"
                      title="Copy token"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => removeConnection(conn.id)}
                      className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 hover:text-red-400 hover:border-red-400/30 transition-all"
                      title="Remove token"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {conn.scopes && conn.scopes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {conn.scopes.map((scope) => (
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

      {/* Note about persistence */}
      <div className="bg-amber-400/5 border border-amber-400/20 rounded-xl p-4">
        <p className="text-xs text-amber-300">
          <strong>Note:</strong> Tokens are stored in your browser session only and are not persisted to disk.
          For production deployments, configure your GitHub token in the <code className="font-mono">.env</code> file
          (<code className="font-mono">GITHUB_TOKEN</code>) on the server.
        </p>
      </div>
    </div>
  );
}
