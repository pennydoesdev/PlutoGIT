"use client";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import { Bell, CheckCircle2, LogOut, ChevronDown, User } from "lucide-react";
import Image from "next/image";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Overview of your PlutoGIT activity" },
  "/connections": { title: "Connections", subtitle: "Manage GitHub tokens and AI provider keys" },
  "/repositories": { title: "Repositories", subtitle: "Browse and manage connected repositories" },
  "/bulk-upload": { title: "Bulk Upload", subtitle: "Push multiple files in a single commit" },
  "/mcp-generator": { title: "MCP Generator", subtitle: "Generate configs for AI clients" },
  "/settings": { title: "Settings", subtitle: "Configure PlutoGIT server and preferences" },
};

function UserMenu() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!session?.user) return null;

  const { name, image, login } = {
    name: session.user.name ?? session.user.login ?? "GitHub User",
    image: session.user.image ?? null,
    login: session.user.login ?? "",
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 bg-slate-900/50 hover:bg-slate-800/50 transition-all"
      >
        {image ? (
          <Image
            src={image}
            alt={name}
            width={24}
            height={24}
            className="w-6 h-6 rounded-full"
          />
        ) : (
          <div className="w-6 h-6 rounded-full bg-pluto-600 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-white" />
          </div>
        )}
        <div className="text-left hidden sm:block">
          <p className="text-xs font-medium text-white leading-none">{name}</p>
          {login && <p className="text-[10px] text-slate-400 mt-0.5">@{login}</p>}
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-52 bg-[#1a1f2e] border border-slate-700 rounded-xl shadow-xl overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-slate-800">
            <p className="text-xs font-medium text-white">{name}</p>
            <p className="text-xs text-slate-400 mt-0.5 truncate">{session.user.email ?? `@${login}`}</p>
          </div>
          <div className="p-1.5">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-400" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const page = pageTitles[pathname] ?? { title: "PlutoGIT", subtitle: "" };

  return (
    <header className="bg-[#141722] border-b border-slate-800 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 className="text-lg font-semibold text-white">{page.title}</h1>
        {page.subtitle && <p className="text-xs text-slate-400 mt-0.5">{page.subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {session && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20">
            <CheckCircle2 className="w-3 h-3" />
            GitHub Connected
          </div>
        )}
        <button className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all">
          <Bell className="w-4 h-4" />
        </button>
        <UserMenu />
      </div>
    </header>
  );
}
