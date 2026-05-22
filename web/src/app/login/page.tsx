import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import LoginForm from "@/components/auth/login-form";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  // Already signed in — send straight to the dashboard.
  if (session) redirect("/");

  return (
    <div className="min-h-screen bg-[#0f1117] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo + brand */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-pluto-500 to-pluto-700 shadow-xl mb-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8 text-white">
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/>
              <path d="M9 18c-4.51 2-5-2-7-2"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">PlutoGIT</h1>
          <p className="text-slate-400 text-sm mt-1">Universal AI → GitHub Connector</p>
        </div>

        <LoginForm />

        {/* Features */}
        <ul className="mt-8 space-y-2 text-xs text-slate-500">
          {[
            "15 MCP tools — push files from any AI model",
            "Bulk commit multiple files in one atomic push",
            "Personal repos, organizations, fine-grained permissions",
            "Deploy the dashboard to Vercel or Cloudflare Pages",
          ].map((text) => (
            <li key={text} className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-pluto-500 flex-shrink-0" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
