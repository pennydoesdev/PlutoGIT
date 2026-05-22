"use client";
import { useState } from "react";
import { Settings, Server, Shield, Bell, Save, RefreshCw, CheckCircle2, ExternalLink } from "lucide-react";

export default function SettingsPage() {
  const [committerName, setCommitterName] = useState("PlutoGIT Bot");
  const [committerEmail, setCommitterEmail] = useState("plutogit@noreply.github.com");
  const [serverUrl, setServerUrl] = useState("http://localhost:3001");
  const [apiKey, setApiKey] = useState("");
  const [notifyOnPush, setNotifyOnPush] = useState(true);
  const [saved, setSaved] = useState(false);

  function save() {
    // In a real deployment, persist to server-side config or localStorage
    localStorage.setItem("plutogit_settings", JSON.stringify({
      committerName, committerEmail, serverUrl, apiKey, notifyOnPush
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Committer */}
      <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-pluto-600/20 border border-pluto-600/30 flex items-center justify-center">
            <Settings className="w-4 h-4 text-pluto-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Committer Identity</h2>
            <p className="text-xs text-slate-400">Name and email used for GitHub commits</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Committer Name</label>
            <input
              value={committerName}
              onChange={(e) => setCommitterName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-pluto-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Committer Email</label>
            <input
              type="email"
              value={committerEmail}
              onChange={(e) => setCommitterEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-pluto-500"
            />
          </div>
        </div>
      </div>

      {/* Server Config */}
      <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">PlutoGIT Server</h2>
            <p className="text-xs text-slate-400">Connection to the standalone MCP/REST server (optional)</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Server URL</label>
            <input
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              placeholder="http://localhost:3001"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-pluto-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Your PlutoGIT API secret"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-pluto-500"
            />
          </div>
          <button
            onClick={() => fetch(`${serverUrl}/health`).then((r) => r.json()).then(console.log)}
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Test server connection
          </button>
        </div>
      </div>

      {/* Security */}
      <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Shield className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Security</h2>
            <p className="text-xs text-slate-400">Token storage and access control</p>
          </div>
        </div>
        <div className="space-y-3 text-sm text-slate-400">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <span>GitHub tokens are never sent to third-party services</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <span>All API calls are made server-side via Next.js API routes</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <span>Tokens stored in <code className="font-mono text-xs">.env.local</code> — not committed to git</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <span>REST API protected by API key authentication</span>
          </div>
        </div>
        <a
          href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-pluto-400 hover:text-pluto-300 mt-4 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          GitHub token security best practices
        </a>
      </div>

      {/* Notifications */}
      <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
            <Bell className="w-4 h-4 text-sky-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Notifications</h2>
            <p className="text-xs text-slate-400">Configure in-app notifications</p>
          </div>
        </div>
        <label className="flex items-center gap-3 cursor-pointer">
          <div
            onClick={() => setNotifyOnPush((v) => !v)}
            className={`w-10 h-6 rounded-full transition-colors relative ${notifyOnPush ? "bg-pluto-600" : "bg-slate-700"}`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notifyOnPush ? "left-5" : "left-1"}`}
            />
          </div>
          <span className="text-sm text-slate-300">Show notification after successful push</span>
        </label>
      </div>

      {/* Save */}
      <button
        onClick={save}
        className="flex items-center gap-2 px-5 py-2.5 bg-pluto-600 hover:bg-pluto-500 text-white rounded-lg text-sm font-medium transition-colors"
      >
        {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saved ? "Saved!" : "Save Settings"}
      </button>
    </div>
  );
}
