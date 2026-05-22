"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  BookOpen,
  Upload,
  Settings,
  Plug,
  Cpu,
  ExternalLink,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/connections", label: "Connections", icon: Plug },
  { href: "/repositories", label: "Repositories", icon: BookOpen },
  { href: "/bulk-upload", label: "Bulk Upload", icon: Upload },
  { href: "/mcp-generator", label: "MCP Generator", icon: Cpu },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[240px] flex-shrink-0 bg-[#141722] border-r border-slate-800 flex flex-col h-screen">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pluto-500 to-pluto-700 flex items-center justify-center shadow-lg">
          <GitBranch className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-lg tracking-tight text-white">PlutoGIT</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? "bg-pluto-600/20 text-pluto-400 border border-pluto-600/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-800 space-y-2">
        <a
          href="https://github.com/pennydoesdev/plutogit"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          GitHub Repository
        </a>
        <p className="text-xs text-slate-600">PlutoGIT v1.0.0</p>
      </div>
    </aside>
  );
}
