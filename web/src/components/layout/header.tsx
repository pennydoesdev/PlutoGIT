"use client";
import { usePathname } from "next/navigation";
import { Bell, CheckCircle2 } from "lucide-react";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Overview of your PlutoGIT activity" },
  "/connections": { title: "Connections", subtitle: "Manage GitHub tokens and AI provider keys" },
  "/repositories": { title: "Repositories", subtitle: "Browse and manage connected repositories" },
  "/bulk-upload": { title: "Bulk Upload", subtitle: "Push multiple files in a single commit" },
  "/mcp-generator": { title: "MCP Generator", subtitle: "Generate configs for AI clients" },
  "/settings": { title: "Settings", subtitle: "Configure PlutoGIT server and preferences" },
};

export default function Header() {
  const pathname = usePathname();
  const page = pageTitles[pathname] ?? { title: "PlutoGIT", subtitle: "" };

  return (
    <header className="bg-[#141722] border-b border-slate-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 className="text-lg font-semibold text-white">{page.title}</h1>
        {page.subtitle && <p className="text-xs text-slate-400 mt-0.5">{page.subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20">
          <CheckCircle2 className="w-3 h-3" />
          Connected
        </div>
        <button className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all">
          <Bell className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
