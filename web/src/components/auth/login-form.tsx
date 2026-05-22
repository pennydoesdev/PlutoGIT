"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function LoginForm() {
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    setLoading(true);
    // callbackUrl sends the user back to the dashboard after OAuth completes.
    await signIn("github", { callbackUrl: "/" });
  }

  return (
    <div className="bg-[#141722] border border-slate-800 rounded-2xl p-8 shadow-xl">
      <h2 className="text-lg font-semibold text-white mb-1">Sign in to continue</h2>
      <p className="text-sm text-slate-400 mb-6">
        PlutoGIT uses GitHub OAuth so your token is never stored on any server.
        You can revoke access at any time from your GitHub settings.
      </p>

      <button
        onClick={handleSignIn}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#24292f] hover:bg-[#2d333b] border border-slate-700 hover:border-slate-500 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
        )}
        {loading ? "Redirecting to GitHub…" : "Continue with GitHub"}
      </button>

      <p className="text-xs text-slate-600 text-center mt-4">
        Requests scopes:{" "}
        {["repo", "read:org", "write:org", "user:email"].map((s, i, arr) => (
          <span key={s}>
            <code className="text-slate-400 font-mono">{s}</code>
            {i < arr.length - 1 && <span className="text-slate-700">, </span>}
          </span>
        ))}
      </p>
    </div>
  );
}
